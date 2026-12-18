import { NextRequest } from "next/server";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { ensureDbReady } from "@/db";
import { webSubscriptions } from "@/db/schema";
import { normalizePairingCode } from "@/lib/routine-and-ingredient-engine";
import {
  CHECKOUT_RECEIPT_COOKIE,
  decodeCheckoutReceipt,
  encodeCheckoutReceipt,
} from "@/lib/checkout-receipt";

const CancelActionSchema = z.object({
  action: z.enum(["lookup", "confirm"]).optional(),
  step: z.enum(["lookup", "confirm"]).optional(),
  identifier: z.string().trim().min(3).max(160).optional(),
  email: z.string().trim().email().optional(),
  pairingCode: z.string().trim().min(4).max(12).optional(),
  subscriptionId: z.string().trim().optional(),
});

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CancelActionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonWithCors({ error: "Invalid cancellation request." }, 400);
    }

    const mode = parsed.data.action ?? parsed.data.step;
    if (!mode) {
      return jsonWithCors({ error: "Invalid cancellation request." }, 400);
    }

    const db = await ensureDbReady();
    const cookieReceipt = decodeCheckoutReceipt(req.cookies.get(CHECKOUT_RECEIPT_COOKIE)?.value);

    if (mode === "lookup") {
      let emailInput = parsed.data.email;
      let codeInput = parsed.data.pairingCode;

      if (!emailInput && !codeInput && parsed.data.identifier) {
        if (parsed.data.identifier.includes("@")) {
          emailInput = parsed.data.identifier;
        } else {
          codeInput = parsed.data.identifier;
        }
      }

      if (!emailInput && !codeInput) {
        return jsonWithCors({ error: "Enter your subscriber email or 6-character pairing code." }, 400);
      }

      const normalizedCode = codeInput ? normalizePairingCode(codeInput) : null;
      const normalizedEmail = emailInput ? emailInput.toLowerCase() : null;

      const rows = normalizedCode
        ? await db
            .select()
            .from(webSubscriptions)
            .where(eq(webSubscriptions.pairingCode, normalizedCode))
            .limit(1)
        : await db
            .select()
            .from(webSubscriptions)
            .where(eq(webSubscriptions.customerEmail, normalizedEmail ?? ""))
            .orderBy(desc(webSubscriptions.createdAt))
            .limit(1);

      const sub = rows[0];
      if (sub) {
        return jsonWithCors({
          ok: true,
          found: true,
          subscription: {
            id: sub.id,
            email: sub.customerEmail,
            planId: sub.planId,
            status: sub.status,
            pairingCode: sub.pairingCode,
            createdAt: sub.createdAt,
          },
        });
      }

      // Serverless fallback: match signed receipt cookie when ephemeral /tmp SQLite is cold
      if (
        cookieReceipt &&
        ((normalizedCode && normalizePairingCode(cookieReceipt.pairingCode) === normalizedCode) ||
          (normalizedEmail && cookieReceipt.email.toLowerCase() === normalizedEmail))
      ) {
        return jsonWithCors({
          ok: true,
          found: true,
          subscription: {
            id: cookieReceipt.id,
            email: cookieReceipt.email,
            planId: cookieReceipt.planId,
            status: cookieReceipt.status,
            pairingCode: cookieReceipt.pairingCode,
            createdAt: cookieReceipt.createdAt,
          },
        });
      }

      return jsonWithCors({ found: false, error: "No active Mirrie web subscription found for these details." }, 404);
    }

    // Step 2: Confirm cancellation (§ 312k BGB)
    if (!parsed.data.subscriptionId) {
      return jsonWithCors({ error: "subscriptionId is required to confirm cancellation." }, 400);
    }

    const found = await db
      .select()
      .from(webSubscriptions)
      .where(eq(webSubscriptions.id, parsed.data.subscriptionId))
      .limit(1);

    if (found[0]) {
      await db
        .update(webSubscriptions)
        .set({ status: "canceled" })
        .where(eq(webSubscriptions.id, found[0].id));

      const res = jsonWithCors({
        ok: true,
        canceled: true,
        canceledAt: new Date().toISOString(),
        subscriptionId: found[0].id,
        email: found[0].customerEmail,
      });

      if (cookieReceipt && cookieReceipt.id === found[0].id) {
        res.cookies.set(
          CHECKOUT_RECEIPT_COOKIE,
          encodeCheckoutReceipt({ ...cookieReceipt, status: "canceled" }),
          {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 60 * 60 * 24 * 30,
          }
        );
      }
      return res;
    }

    if (cookieReceipt && cookieReceipt.id === parsed.data.subscriptionId) {
      const res = jsonWithCors({
        ok: true,
        canceled: true,
        canceledAt: new Date().toISOString(),
        subscriptionId: cookieReceipt.id,
        email: cookieReceipt.email,
      });
      res.cookies.set(
        CHECKOUT_RECEIPT_COOKIE,
        encodeCheckoutReceipt({ ...cookieReceipt, status: "canceled" }),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 24 * 30,
        }
      );
      return res;
    }

    return jsonWithCors({ error: "Subscription not found." }, 404);
  } catch (err) {
    console.error("[api/cancel]", err);
    return jsonWithCors({ error: "Cancellation request failed." }, 500);
  }
}
