import { NextRequest } from "next/server";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { ensureDbReady } from "@/db";
import { webSubscriptions, type WebSubscriptionRow } from "@/db/schema";
import { normalizePairingCode } from "@/lib/routine-and-ingredient-engine";

const ClaimSchema = z.object({
  pairingCode: z.string().trim().optional(),
  email: z.string().trim().email().optional(),
});

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ClaimSchema.safeParse(body);
    if (!parsed.success || (!parsed.data.pairingCode && !parsed.data.email)) {
      return jsonWithCors({ error: "Provide a 6-character pairingCode or subscriber email." }, 400);
    }

    const db = await ensureDbReady();
    let rows: WebSubscriptionRow[] = [];

    if (parsed.data.pairingCode) {
      const normalized = normalizePairingCode(parsed.data.pairingCode);
      rows = await db
        .select()
        .from(webSubscriptions)
        .where(eq(webSubscriptions.pairingCode, normalized))
        .limit(1);
    } else if (parsed.data.email) {
      rows = await db
        .select()
        .from(webSubscriptions)
        .where(eq(webSubscriptions.customerEmail, parsed.data.email.toLowerCase()))
        .orderBy(desc(webSubscriptions.createdAt))
        .limit(1);
    }

    const sub = rows[0];
    if (!sub) {
      return jsonWithCors({ entitlementActive: false, error: "No matching subscription found." }, 404);
    }

    const entitlementActive = sub.status === "trialing" || sub.status === "active";
    if (entitlementActive && !sub.claimedOnIosAt) {
      await db
        .update(webSubscriptions)
        .set({ claimedOnIosAt: new Date().toISOString() })
        .where(eq(webSubscriptions.id, sub.id));
    }

    return jsonWithCors({
      ok: true,
      rcAppUserId: sub.rcAppUserId,
      entitlementActive,
      planId: sub.planId,
      status: sub.status,
      pairingCode: sub.pairingCode,
    });
  } catch (err) {
    console.error("[entitlements/claim]", err);
    return jsonWithCors({ error: "Entitlement verification failed." }, 500);
  }
}
