import { NextRequest } from "next/server";
import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { jsonWithCors } from "@/lib/cors";
import { ensureDbReady } from "@/db";
import { webSubscriptions } from "@/db/schema";
import { generatePairingCode } from "@/lib/routine-and-ingredient-engine";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const event = JSON.parse(rawBody) as {
      type?: string;
      data?: {
        object?: {
          id?: string;
          customer?: string;
          subscription?: string;
          customer_email?: string;
          client_reference_id?: string;
          metadata?: Record<string, string>;
        };
      };
    };

    const db = await ensureDbReady();
    const obj = event.data?.object;
    if (!obj) {
      return jsonWithCors({ received: true, ignored: true });
    }

    if (event.type === "checkout.session.completed") {
      const sessionId = obj.id ?? "";
      const rcAppUserId = obj.client_reference_id || obj.metadata?.rc_app_user_id || `mir_rc_${crypto.randomBytes(8).toString("hex")}`;
      const stripeSubId = obj.subscription ?? `sub_${crypto.randomBytes(6).toString("hex")}`;
      const now = new Date().toISOString();

      let revenueCatSynced = false;
      const rcKey = process.env.REVENUECAT_STRIPE_PUBLIC_KEY;
      if (rcKey && stripeSubId) {
        try {
          const res = await fetch("https://api.revenuecat.com/v1/receipts", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${rcKey}`,
              "Content-Type": "application/json",
              "X-Platform": "stripe",
            },
            body: JSON.stringify({ app_user_id: rcAppUserId, fetch_token: stripeSubId }),
          });
          revenueCatSynced = res.ok;
        } catch {
          revenueCatSynced = false;
        }
      }

      const existing = sessionId
        ? await db.select().from(webSubscriptions).where(eq(webSubscriptions.stripeCheckoutSessionId, sessionId)).limit(1)
        : [];

      if (existing[0]) {
        await db
          .update(webSubscriptions)
          .set({
            stripeCustomerId: obj.customer ?? existing[0].stripeCustomerId,
            stripeSubscriptionId: stripeSubId,
            revenueCatSynced,
            status: "active",
          })
          .where(eq(webSubscriptions.id, existing[0].id));
      } else {
        await db.insert(webSubscriptions).values({
          id: crypto.randomUUID(),
          rcAppUserId,
          customerEmail: (obj.customer_email ?? "subscriber@mirrie.app").toLowerCase(),
          planId: obj.metadata?.plan_id === "weekly_trial_599" ? "weekly_trial_599" : "annual_3999",
          stripeCustomerId: obj.customer ?? null,
          stripeSubscriptionId: stripeSubId,
          stripeCheckoutSessionId: sessionId || null,
          pairingCode: generatePairingCode(),
          revenueCatSynced,
          withdrawalWaiverAcceptedAt: obj.metadata?.withdrawal_waiver_ts ?? now,
          status: "active",
          createdAt: now,
        });
      }

      return jsonWithCors({ received: true, revenueCatSynced });
    }

    if (event.type === "customer.subscription.deleted" && obj.id) {
      await db
        .update(webSubscriptions)
        .set({ status: "canceled" })
        .where(eq(webSubscriptions.stripeSubscriptionId, obj.id));
      return jsonWithCors({ received: true, canceled: true });
    }

    return jsonWithCors({ received: true });
  } catch (err) {
    console.error("[stripe/webhook]", err);
    return jsonWithCors({ error: "Webhook processing error." }, 400);
  }
}
