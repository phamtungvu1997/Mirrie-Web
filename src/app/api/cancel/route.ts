import { NextRequest } from "next/server";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { ensureDbReady } from "@/db";
import { webSubscriptions } from "@/db/schema";
import { normalizePairingCode } from "@/lib/routine-and-ingredient-engine";

const CancelSchema = z.object({
  action: z.enum(["lookup", "cancel"]),
  email: z.string().trim().email().optional(),
  pairingCode: z.string().trim().optional(),
  subscriptionId: z.string().trim().optional(),
});

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CancelSchema.safeParse(body);
    if (!parsed.success) {
      return jsonWithCors({ error: "Invalid cancellation request." }, 400);
    }

    const db = await ensureDbReady();

    if (parsed.data.action === "lookup") {
      if (!parsed.data.email && !parsed.data.pairingCode) {
        return jsonWithCors({ error: "Enter your subscriber email or 6-character pairing code." }, 400);
      }

      const rows = parsed.data.pairingCode
        ? await db
            .select()
            .from(webSubscriptions)
            .where(eq(webSubscriptions.pairingCode, normalizePairingCode(parsed.data.pairingCode)))
            .limit(1)
        : await db
            .select()
            .from(webSubscriptions)
            .where(eq(webSubscriptions.customerEmail, (parsed.data.email ?? "").toLowerCase()))
            .orderBy(desc(webSubscriptions.createdAt))
            .limit(1);

      const sub = rows[0];
      if (!sub) {
        return jsonWithCors({ found: false, error: "No active Mirrie web subscription found for these details." }, 404);
      }

      return jsonWithCors({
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

    // Step 2: Confirm cancellation (§ 312k BGB)
    if (!parsed.data.subscriptionId) {
      return jsonWithCors({ error: "subscriptionId is required to confirm cancellation." }, 400);
    }

    const found = await db
      .select()
      .from(webSubscriptions)
      .where(eq(webSubscriptions.id, parsed.data.subscriptionId))
      .limit(1);

    if (!found[0]) {
      return jsonWithCors({ error: "Subscription not found." }, 404);
    }

    await db
      .update(webSubscriptions)
      .set({ status: "canceled" })
      .where(eq(webSubscriptions.id, found[0].id));

    return jsonWithCors({
      ok: true,
      canceled: true,
      canceledAt: new Date().toISOString(),
      subscriptionId: found[0].id,
      email: found[0].customerEmail,
    });
  } catch (err) {
    console.error("[api/cancel]", err);
    return jsonWithCors({ error: "Cancellation request failed." }, 500);
  }
}
