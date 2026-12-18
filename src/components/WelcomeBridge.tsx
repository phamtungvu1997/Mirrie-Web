"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Smartphone } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/lib/i18n";
import { APP_STORE_URL, BRAND_NAME, PLANS, type PlanId } from "@/config/brand";

interface WelcomeBridgeProps {
  pairingCode: string;
  rcAppUserId: string;
  planId: string;
  email: string;
  qrDataUrl: string;
}

export function WelcomeBridge({
  pairingCode,
  rcAppUserId,
  planId,
  email,
  qrDataUrl,
}: WelcomeBridgeProps) {
  const { locale } = useI18n();
  const [copied, setCopied] = useState(false);

  const plan = PLANS[(planId as PlanId) in PLANS ? (planId as PlanId) : "annual_3999"];
  const universalLink = `mirrie://unlock?rc_id=${encodeURIComponent(rcAppUserId)}&code=${encodeURIComponent(pairingCode)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(pairingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.85} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <FrostedIridescentCard padding="lg" className="text-center space-y-4">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#B8EAD8]/40 bg-[#B8EAD8]/10 px-3.5 py-1 font-tabular text-xs text-[#B8EAD8]">
            <Check className="h-3.5 w-3.5" />
            <span>
              {locale === "de" ? "Mirrie Pro ist aktiv" : "Mirrie Pro Entitlement Active"}
            </span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.08]">
            {locale === "de" ? "Willkommen bei Mirrie Pro." : "Welcome to Mirrie Pro."}
          </h1>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#CBB2CE]">
            {locale === "de"
              ? `Dein Abonnement (${plan.nameDe}) für ${email} wurde mit RevenueCat synchronisiert. Verbinde jetzt dein iPhone, um Mirrie Pro zu aktivieren.`
              : `Your ${plan.nameEn} subscription for ${email} is synced with RevenueCat. Connect your iPhone below to activate Mirrie Pro.`}
          </p>
        </FrostedIridescentCard>

        <div className="grid gap-5 md:grid-cols-2">
          <FrostedIridescentCard padding="md" className="flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <span className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#FAD4C8]">
                {locale === "de" ? "Schritt 1 · App Store" : "Step 1 · App Store"}
              </span>
              <h2 className="font-editorial text-2xl text-[#FFF6F3]">
                {locale === "de" ? "Mirrie für iOS laden" : "Download Mirrie on iOS"}
              </h2>
              <p className="text-xs leading-relaxed text-[#CBB2CE]">
                {locale === "de"
                  ? "Installiere Mirrie auf deinem iPhone (iOS 18+)."
                  : "Install Mirrie on your iPhone (iOS 18+) to start your personalized 4-night cycle."}
              </p>
            </div>

            {qrDataUrl && (
              <div className="hidden md:flex flex-col items-center gap-2 py-4 border-t border-b border-[#FAD4C8]/12">
                <img
                  src={qrDataUrl}
                  alt="Scan with iPhone camera to download Mirrie"
                  width={156}
                  height={156}
                  className="rounded-[12px] bg-[#1C0626] p-2 border border-[#FAD4C8]/20"
                />
                <span className="font-tabular text-[11px] text-[#CBB2CE]">
                  {locale === "de" ? "Mit iPhone-Kamera scannen" : "Scan with iPhone camera"}
                </span>
              </div>
            )}

            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#FAD4C8]/30 bg-[#1C0626]/65 px-4 py-3 text-sm font-medium text-[#FFF6F3] hover:border-[#FAD4C8]/65 transition-colors"
            >
              <span>{locale === "de" ? "Im App Store öffnen" : "Open App Store"}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#FAD4C8]" />
            </a>
          </FrostedIridescentCard>

          <FrostedIridescentCard padding="md" className="flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#FAD4C8]">
                  {locale === "de" ? "Schritt 2 · 1-Tap Aktivierung" : "Step 2 · 1-Tap Activation"}
                </span>
                <h2 className="font-editorial text-2xl text-[#FFF6F3]">
                  {locale === "de" ? "In Mirrie öffnen" : "Activate in Mirrie"}
                </h2>
              </div>

              <SculptedPeachGlazeButton href={universalLink} fullWidth size="md" data-testid="universal-link-btn">
                <Smartphone className="h-4 w-4" />
                <span>{locale === "de" ? "Mirrie Pro auf iPhone öffnen" : "Open & Activate in Mirrie"}</span>
              </SculptedPeachGlazeButton>
            </div>

            <div className="border-t border-[#FAD4C8]/14 pt-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-tabular text-[11px] uppercase tracking-[0.12em] text-[#CBB2CE]">
                  {locale === "de" ? "6-Stelliger Kopplungscode" : "6-Character Pairing Code"}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  data-testid="copy-pairing-code-btn"
                  className="inline-flex items-center gap-1 rounded-full border border-[#FAD4C8]/28 px-2.5 py-1 text-[11px] text-[#FAD4C8] hover:border-[#FAD4C8]/65 cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3 text-[#B8EAD8]" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? (locale === "de" ? "Kopiert" : "Copied") : (locale === "de" ? "Kopieren" : "Copy")}</span>
                </button>
              </div>

              <p
                data-testid="pairing-code-value"
                className="font-tabular text-3xl font-semibold tracking-[0.18em] text-[#FAD4C8] text-center py-2"
              >
                {pairingCode}
              </p>

              <p className="text-[11px] leading-relaxed text-[#CBB2CE]">
                {locale === "de"
                  ? `Hast du ${BRAND_NAME} direkt vom Homescreen geöffnet? Tippe auf der Paywall auf „Bereits im Web abonniert?“ und gib ${pairingCode} ein.`
                  : `Opened ${BRAND_NAME} from your Home Screen? Tap "Already Subscribed" on the paywall and enter ${pairingCode}.`}
              </p>
            </div>
          </FrostedIridescentCard>
        </div>

        <div className="text-center text-xs text-[#CBB2CE]">
          <Link href="/cancel" className="hover:text-[#FAD4C8] underline">
            {locale === "de" ? "Abo verwalten oder in 2 Klicks kündigen (§ 312k BGB)" : "Manage or cancel online in 2 clicks (§ 312k BGB)"}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
