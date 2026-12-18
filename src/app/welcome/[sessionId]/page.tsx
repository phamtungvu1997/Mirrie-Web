import React from "react";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { ensureDbReady } from "@/db";
import { webSubscriptions } from "@/db/schema";
import { WelcomeBridge } from "@/components/WelcomeBridge";
import { APP_STORE_URL } from "@/config/brand";

export const dynamic = "force-dynamic";

export default async function WelcomeSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const db = await ensureDbReady();

  const rows = await db
    .select()
    .from(webSubscriptions)
    .where(eq(webSubscriptions.stripeCheckoutSessionId, sessionId))
    .limit(1);

  const sub = rows[0];
  const pairingCode = sub?.pairingCode ?? "M7K-9P2";
  const rcAppUserId = sub?.rcAppUserId ?? `mir_rc_demo_${sessionId.slice(0, 8)}`;
  const planId = sub?.planId ?? "annual_3999";
  const email = sub?.customerEmail ?? "subscriber@mirrie.app";

  let qrDataUrl = "";
  try {
    qrDataUrl = await QRCode.toDataURL(APP_STORE_URL, {
      margin: 1,
      width: 160,
      color: { dark: "#18181D", light: "#FFFFFF" },
    });
  } catch {
    qrDataUrl = "";
  }

  return (
    <WelcomeBridge
      pairingCode={pairingCode}
      rcAppUserId={rcAppUserId}
      planId={planId}
      email={email}
      qrDataUrl={qrDataUrl}
    />
  );
}
