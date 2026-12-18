import crypto from "node:crypto";

export const CHECKOUT_RECEIPT_COOKIE = "mirrie_checkout_receipt";

export interface CheckoutReceiptPayload {
  id: string;
  sessionId: string;
  email: string;
  planId: "annual_3999" | "weekly_trial_599";
  pairingCode: string;
  rcAppUserId: string;
  status: "trialing" | "active" | "canceled";
  createdAt: string;
}

function getSigningSecret(): string {
  return (
    process.env.RECEIPT_SIGNING_SECRET ||
    process.env.STRIPE_WEBHOOK_SECRET ||
    process.env.STRIPE_SECRET_KEY ||
    "mirrie-web-receipt-fallback-key-2026"
  );
}

export function encodeCheckoutReceipt(payload: CheckoutReceiptPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function decodeCheckoutReceipt(token: string | undefined): CheckoutReceiptPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as CheckoutReceiptPayload;
    if (!parsed?.sessionId || !parsed?.email || !parsed?.pairingCode) return null;
    return parsed;
  } catch {
    return null;
  }
}
