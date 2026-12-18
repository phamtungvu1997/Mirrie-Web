"use client";

import React, { useState } from "react";
import { Check, AlertTriangle } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/lib/i18n";

interface LookedUpSubscription {
  id: string;
  email: string;
  planId: string;
  status: string;
  pairingCode: string;
  createdAt: string;
}

export default function CancelSubscriptionPage() {
  const { locale } = useI18n();
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [foundSub, setFoundSub] = useState<LookedUpSubscription | null>(null);
  const [canceledAt, setCanceledAt] = useState<string | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFoundSub(null);
    setCanceledAt(null);
    const trimmed = identifier.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      const payload = trimmed.includes("@")
        ? { action: "lookup", email: trimmed }
        : { action: "lookup", pairingCode: trimmed };

      const res = await fetch("/api/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { found?: boolean; subscription?: LookedUpSubscription; error?: string };
      if (!res.ok || !data.subscription) {
        setError(data.error ?? "No matching subscription found.");
      } else {
        setFoundSub(data.subscription);
      }
    } catch {
      setError("Network error while looking up subscription.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmCancel() {
    if (!foundSub) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", subscriptionId: foundSub.id }),
      });
      const data = (await res.json()) as { canceled?: boolean; canceledAt?: string; error?: string };
      if (!res.ok || !data.canceled) {
        setError(data.error ?? "Cancellation failed.");
      } else {
        setCanceledAt(data.canceledAt ?? new Date().toISOString());
        setFoundSub({ ...foundSub, status: "canceled" });
      }
    } catch {
      setError("Network error while confirming cancellation.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.35} />
      <Navbar />

      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <div className="space-y-2">
          <p className="font-tabular text-xs uppercase tracking-[0.16em] text-[#FAD4C8]">
            § 312k BGB · Online-Kündigung
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl">
            {locale === "de" ? "Verträge hier kündigen" : "Cancel Subscription in 2 Clicks"}
          </h1>
          <p className="text-sm text-[#CBB2CE] leading-relaxed">
            {locale === "de"
              ? "Gib deine Abonnement-E-Mail oder deinen 6-stelligen Kopplungscode ein, um dein Mirrie Web-Abo sofort online zu beenden."
              : "Enter your subscriber email or 6-character pairing code to look up and cancel your Mirrie web subscription online in two steps."}
          </p>
        </div>

        <FrostedIridescentCard padding="lg" className="space-y-5">
          <form onSubmit={handleLookup} className="space-y-3.5">
            <label htmlFor="cancel-identifier" className="block text-xs font-medium text-[#CBB2CE]">
              {locale === "de" ? "E-Mail-Adresse oder 6-stelliger Code (z. B. M7K-9P2)" : "Subscriber Email or 6-Character Pairing Code"}
            </label>
            <input
              id="cancel-identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or M7K-9P2"
              className="glaze-input w-full px-4 py-3 text-sm"
            />
            <SculptedPeachGlazeButton type="submit" fullWidth disabled={loading}>
              {loading
                ? locale === "de"
                  ? "Suche Abo…"
                  : "Looking up…"
                : locale === "de"
                ? "Schritt 1: Vertrag finden"
                : "Step 1: Find Subscription"}
            </SculptedPeachGlazeButton>
          </form>

          {error && (
            <div className="rounded-2xl border border-[#F4AE78]/45 bg-[#F4AE78]/12 p-3.5 text-xs text-[#F4AE78] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {foundSub && !canceledAt && (
            <div className="rounded-2xl border border-[#FAD4C8]/30 bg-[#1C0626]/75 p-4 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#CBB2CE]">Email</span>
                <span className="text-[#FFF6F3] font-medium">{foundSub.email}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#CBB2CE]">Plan</span>
                <span className="font-tabular text-[#FAD4C8]">{foundSub.planId}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#CBB2CE]">Status</span>
                <span className="font-tabular uppercase text-[#B8EAD8]">{foundSub.status}</span>
              </div>

              {foundSub.status !== "canceled" ? (
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={loading}
                  className="mt-2 w-full rounded-full border border-[#F4AE78]/65 bg-[#F4AE78]/20 py-3 text-sm font-semibold text-[#FFF6F3] hover:bg-[#F4AE78]/30 transition-colors cursor-pointer"
                >
                  {locale === "de" ? "Schritt 2: Jetzt kündigen" : "Step 2: Confirm Cancellation Now"}
                </button>
              ) : (
                <p className="text-xs text-[#B8EAD8]">This subscription is already canceled.</p>
              )}
            </div>
          )}

          {canceledAt && (
            <div className="rounded-2xl border border-[#B8EAD8]/45 bg-[#B8EAD8]/12 p-4 space-y-1.5 text-xs text-[#B8EAD8]">
              <div className="flex items-center gap-2 font-semibold text-sm text-[#FFF6F3]">
                <Check className="h-4 w-4 text-[#B8EAD8]" />
                <span>{locale === "de" ? "Kündigung bestätigt" : "Cancellation Confirmed"}</span>
              </div>
              <p>
                {locale === "de"
                  ? `Dein Vertrag wurde am ${canceledAt} erfolgreich gekündigt. Es erfolgen keine weiteren Abbuchungen.`
                  : `Your subscription was canceled at ${canceledAt}. No further renewals will be billed.`}
              </p>
            </div>
          )}
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
