import React from "react";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import QRCode from "qrcode";
import { ensureDbReady } from "@/db";
import { webSubscriptions } from "@/db/schema";
import { WelcomeBridge } from "@/components/WelcomeBridge";
import { HAS_LIVE_APP_STORE, LIVE_APP_STORE_URL } from "@/config/brand";
import {
  CHECKOUT_RECEIPT_COOKIE,
  decodeCheckoutReceipt,
} from "@/lib/checkout-receipt";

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
  const cookieStore = await cookies();
  const receipt = decodeCheckoutReceipt(cookieStore.get(CHECKOUT_RECEIPT_COOKIE)?.value);
  const matchingReceipt = receipt && receipt.sessionId === sessionId ? receipt : null;

  const pairingCode = sub?.pairingCode ?? matchingReceipt?.pairingCode ?? "M7K-9P2";
  const rcAppUserId =
    sub?.rcAppUserId ?? matchingReceipt?.rcAppUserId ?? `mir_rc_demo_${sessionId.slice(0, 8)}`;
  const planId = sub?.planId ?? matchingReceipt?.planId ?? "annual_3999";
  const email = sub?.customerEmail ?? matchingReceipt?.email ?? "subscriber@mirrie.app";
  const isVerifiedSession = Boolean(sub || matchingReceipt);

  const qrTargetUrl = HAS_LIVE_APP_STORE
    ? LIVE_APP_STORE_URL
    : `https://mirrie-web.vercel.app/welcome/${encodeURIComponent(sessionId)}`;

  let qrDataUrl = "";
  try {
    qrDataUrl = await QRCode.toDataURL(qrTargetUrl, {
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
      qrTargetUrl={qrTargetUrl}
      isVerifiedSession={isVerifiedSession}
    />
  );
}
