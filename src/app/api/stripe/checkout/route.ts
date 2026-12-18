import { NextRequest } from "next/server";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { ensureDbReady } from "@/db";
import { quizSessions, webSubscriptions } from "@/db/schema";
import { generatePairingCode } from "@/lib/routine-and-ingredient-engine";
import { PLANS } from "@/config/brand";
import {
  CHECKOUT_RECEIPT_COOKIE,
  encodeCheckoutReceipt,
  type CheckoutReceiptPayload,
} from "@/lib/checkout-receipt";

const CheckoutSchema = z.object({
  quizSessionId: z.string().trim().optional(),
  email: z.string().trim().email(),
  planId: z.enum(["annual_3999", "weekly_trial_599"]),
  freeTrialEnabled: z.boolean().optional().default(true),
  withdrawalWaiverAccepted: z.literal(true),
  locale: z.enum(["en", "de"]).optional().default("en"),
});

async function syncToRevenueCat(rcAppUserId: string, stripeToken: string): Promise<boolean> {
  const rcKey = process.env.REVENUECAT_STRIPE_PUBLIC_KEY;
  if (!rcKey) return false;
  try {
    const res = await fetch("https://api.revenuecat.com/v1/receipts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${rcKey}`,
        "Content-Type": "application/json",
        "X-Platform": "stripe",
      },
      body: JSON.stringify({
        app_user_id: rcAppUserId,
        fetch_token: stripeToken,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function attachReceiptCookie(
  res: ReturnType<typeof jsonWithCors>,
  receipt: CheckoutReceiptPayload
) {
  res.cookies.set(CHECKOUT_RECEIPT_COOKIE, encodeCheckoutReceipt(receipt), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return jsonWithCors(
        {
          error: "Valid email, plan selection, and § 356 Abs. 5 BGB digital withdrawal waiver consent are required.",
          details: parsed.error.flatten(),
        },
        400
      );
    }

    const db = await ensureDbReady();
    const { quizSessionId, email, planId, freeTrialEnabled } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    const now = new Date().toISOString();

    let rcAppUserId = `mir_rc_${crypto.randomBytes(8).toString("hex")}`;
    if (quizSessionId) {
      const found = await db.select().from(quizSessions).where(eq(quizSessions.id, quizSessionId)).limit(1);
      if (found[0]) {
        rcAppUserId = found[0].rcAppUserId;
      }
    }

    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    const origin = req.nextUrl.origin;

    if (stripeSecret) {
      const plan = PLANS[planId];
      const params = new URLSearchParams();
      params.set("mode", "subscription");
      params.set("customer_email", normalizedEmail);
      params.set("client_reference_id", rcAppUserId);
      params.set("success_url", `${origin}/welcome/{CHECKOUT_SESSION_ID}`);
      params.set("cancel_url", `${origin}/start`);
      params.set("metadata[rc_app_user_id]", rcAppUserId);
      params.set("metadata[quiz_session_id]", quizSessionId ?? "");
      params.set("metadata[withdrawal_waiver_ts]", now);
      params.set("metadata[plan_id]", planId);
      params.set("line_items[0][price_data][currency]", "eur");
      params.set("line_items[0][price_data][unit_amount]", String(Math.round(plan.priceEur * 100)));
      params.set("line_items[0][price_data][recurring][interval]", planId === "annual_3999" ? "year" : "week");
      params.set("line_items[0][price_data][product_data][name]", plan.nameEn);
      params.set("line_items[0][quantity]", "1");
      if (freeTrialEnabled && plan.trialDays > 0) {
        params.set("subscription_data[trial_period_days]", String(plan.trialDays));
      }

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeSecret}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });

      if (!stripeRes.ok) {
        const text = await stripeRes.text();
        return jsonWithCors({ error: "Stripe Checkout creation failed", detail: text.slice(0, 300) }, 502);
      }

      const stripeSession = (await stripeRes.json()) as { id: string; url: string };
      const subId = crypto.randomUUID();
      const pairingCode = generatePairingCode();
      const status = freeTrialEnabled ? "trialing" : "active";

      await db.insert(webSubscriptions).values({
        id: subId,
        rcAppUserId,
        customerEmail: normalizedEmail,
        planId,
        stripeCheckoutSessionId: stripeSession.id,
        pairingCode,
        revenueCatSynced: false,
        withdrawalWaiverAcceptedAt: now,
        status,
        createdAt: now,
      });

      const res = jsonWithCors({
        ok: true,
        sandbox: false,
        url: stripeSession.url,
        sessionId: stripeSession.id,
        pairingCode,
        rcAppUserId,
      });

      return attachReceiptCookie(res, {
        id: subId,
        sessionId: stripeSession.id,
        email: normalizedEmail,
        planId,
        pairingCode,
        rcAppUserId,
        status,
        createdAt: now,
      });
    }

    // Automatic Local Sandbox Checkout Simulator when STRIPE_SECRET_KEY is unset
    const subId = crypto.randomUUID();
    const sandboxSessionId = `cs_sandbox_${crypto.randomBytes(10).toString("hex")}`;
    const sandboxSubId = `sub_sandbox_${crypto.randomBytes(8).toString("hex")}`;
    const sandboxCusId = `cus_sandbox_${crypto.randomBytes(8).toString("hex")}`;
    const pairingCode = generatePairingCode();
    const rcSynced = await syncToRevenueCat(rcAppUserId, sandboxSubId);
    const status = freeTrialEnabled ? "trialing" : "active";

    await db.insert(webSubscriptions).values({
      id: subId,
      rcAppUserId,
      customerEmail: normalizedEmail,
      planId,
      stripeCustomerId: sandboxCusId,
      stripeSubscriptionId: sandboxSubId,
      stripeCheckoutSessionId: sandboxSessionId,
      pairingCode,
      revenueCatSynced: rcSynced,
      withdrawalWaiverAcceptedAt: now,
      status,
      createdAt: now,
    });

    const res = jsonWithCors({
      ok: true,
      sandbox: true,
      url: `/welcome/${sandboxSessionId}`,
      sessionId: sandboxSessionId,
      pairingCode,
      rcAppUserId,
    });

    return attachReceiptCookie(res, {
      id: subId,
      sessionId: sandboxSessionId,
      email: normalizedEmail,
      planId,
      pairingCode,
      rcAppUserId,
      status,
      createdAt: now,
    });
  } catch (err) {
    console.error("[stripe/checkout]", err);
    return jsonWithCors({ error: "Checkout initialization failed." }, 500);
  }
}
