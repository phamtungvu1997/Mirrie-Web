"use client";

import React, { useState } from "react";
import { Check, AlertTriangle } from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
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


function formatPlanLabel(planId: string, locale: string): string {
  const key = planId.trim().toLowerCase();
  if (key === "annual_3999") return locale === "de" ? "Mirrie Pro Jahresabo" : "Mirrie Pro Annual";
  if (key === "weekly_599" || key === "weekly_trial_599") return locale === "de" ? "Mirrie Pro Wochenabo" : "Mirrie Pro Weekly";
  return planId;
}

function formatStatusLabel(status: string, locale: string): string {
  const key = status.trim().toUpperCase();
  if (key === "TRIALING") return locale === "de" ? "3-Tage-Testphase" : "3-Day Free Trial";
  if (key === "ACTIVE") return locale === "de" ? "Aktiv" : "Active";
  if (key === "CANCELED" || key === "CANCELLED") return locale === "de" ? "Gekündigt" : "Canceled";
  return status;
}

function formatCanceledAt(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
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
    if (!identifier.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "lookup", identifier: identifier.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        subscription?: LookedUpSubscription;
        error?: string;
      };
      if (!res.ok || !data.subscription) {
        setError(
          data.error ??
            (locale === "de"
              ? "Kein passendes Abonnement gefunden."
              : "No matching subscription found.")
        );
      } else {
        setFoundSub(data.subscription);
      }
    } catch {
      setError(locale === "de" ? "Netzwerkfehler." : "Network error.");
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
        body: JSON.stringify({ step: "confirm", subscriptionId: foundSub.id }),
      });
      const data = (await res.json()) as { ok?: boolean; canceledAt?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Cancellation failed.");
      } else {
        setCanceledAt(data.canceledAt ?? new Date().toISOString());
        setFoundSub({ ...foundSub, status: "canceled" });
      }
    } catch {
      setError(locale === "de" ? "Netzwerkfehler." : "Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <MorningAuraCanvas warmth={0.5} />
      <Navbar />

      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-14 sm:px-6 space-y-6">
        <div className="space-y-2">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#18181D]">
            {locale === "de" ? "Vertrag kündigen" : "Cancel Subscription"}
          </h1>
          <p className="text-sm leading-relaxed text-[#6E6E7C]">
            {locale === "de"
              ? "Gib deine E-Mail-Adresse oder deinen 6-stelligen Kopplungscode ein, um dein Web-Abonnement in 2 Klicks sofort online zu kündigen (§ 312k BGB)."
              : "Enter your email address or 6-character pairing code to cancel your web subscription online in two clicks (§ 312k BGB)."}
          </p>
        </div>

        <LoviCard padding="lg" className="space-y-5">
          <form onSubmit={handleLookup} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cancel-identifier" className="text-xs font-medium text-[#6E6E7C]">
                {locale === "de" ? "E-Mail oder Kopplungscode" : "Email or Pairing Code"}
              </label>
              <input
                id="cancel-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="clara@mirrie.app oder M7K-9P2"
                className="lovi-input w-full px-4 py-3.5 text-sm"
                required
              />
            </div>

            <LoviPrimaryButton type="submit" fullWidth disabled={loading}>
              {loading
                ? locale === "de"
                  ? "Suche läuft…"
                  : "Searching…"
                : locale === "de"
                ? "Schritt 1: Abo finden"
                : "Step 1: Find Subscription"}
            </LoviPrimaryButton>
          </form>

          {error && (
            <div className="flex items-start gap-2.5 rounded-[16px] bg-[#FFF0EE] p-4 text-xs text-[#D96052]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {foundSub && (
            <div className="border-t border-[#18181D]/[0.08] pt-5 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#6E6E7C]">{locale === "de" ? "E-Mail" : "Email"}</span>
                <span className="font-medium text-[#18181D]">{foundSub.email}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6E6E7C]">Plan</span>
                <span className="font-medium text-[#18181D]">{formatPlanLabel(foundSub.planId, locale)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6E6E7C]">Status</span>
                <span className="font-medium text-[#3FA66C]">
                  {formatStatusLabel(foundSub.status, locale)}
                </span>
              </div>

              {foundSub.status.toLowerCase() !== "canceled" ? (
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={loading}
                  className="mt-2 w-full rounded-full bg-[#D96052] py-3 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(217,96,82,0.28)] hover:brightness-105 transition-all cursor-pointer"
                >
                  {locale === "de" ? "Schritt 2: Jetzt kündigen" : "Step 2: Confirm Cancellation Now"}
                </button>
              ) : (
                <p className="text-xs text-[#3FA66C] font-medium">
                  {locale === "de" ? "Dieses Abonnement ist bereits gekündigt." : "This subscription is already canceled."}
                </p>
              )}
            </div>
          )}

          {canceledAt && (
            <div className="rounded-[18px] bg-[#ECF9F1] p-4 space-y-1 text-xs text-[#18181D]">
              <div className="flex items-center gap-2 font-semibold text-sm text-[#3FA66C]">
                <Check className="h-4 w-4" />
                <span>{locale === "de" ? "Kündigung bestätigt" : "Cancellation Confirmed"}</span>
              </div>
              <p className="text-[#6E6E7C]">
                {locale === "de"
                  ? `Dein Vertrag wurde am ${formatCanceledAt(canceledAt, locale)} erfolgreich gekündigt. Es erfolgen keine weiteren Abbuchungen.`
                  : `Your subscription was canceled at ${formatCanceledAt(canceledAt, locale)}. No further renewals will be billed.`}
              </p>
            </div>
          )}
        </LoviCard>
      </main>

      <Footer />
    </div>
  );
}
