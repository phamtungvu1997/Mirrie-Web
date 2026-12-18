"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Smartphone } from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { MirriePearlOrb } from "@/components/lovi/MirriePearlOrb";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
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
      <MorningAuraCanvas warmth={0.85} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <LoviCard padding="lg" className="text-center space-y-4">
          <div className="mx-auto flex justify-center">
            <MirriePearlOrb size="md" />
          </div>

          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#ECF9F1] px-3.5 py-1.5 font-tabular text-xs font-medium text-[#3FA66C]">
            <Check className="h-3.5 w-3.5" />
            <span>
              {locale === "de" ? "Mirrie Pro ist aktiv" : "Mirrie Pro Active"}
            </span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.08] text-[#18181D]">
            {locale === "de" ? "Willkommen bei Mirrie." : "Welcome to Mirrie Pro."}
          </h1>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6E6E7C]">
            {locale === "de"
              ? <>Dein Abonnement ({plan.nameDe}) für <span className="whitespace-nowrap text-[#18181D]">{email}</span> wurde mit RevenueCat synchronisiert. Verbinde jetzt dein iPhone, um deinen Plan zu starten.</>
              : <>Your {plan.nameEn} subscription for <span className="whitespace-nowrap text-[#18181D]">{email}</span> is synced with RevenueCat. Connect your iPhone below to start your routine.</>}
          </p>
        </LoviCard>

        <div className="grid gap-6 md:grid-cols-2">
          <LoviCard padding="md" className="flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <span className="font-tabular text-xs font-medium text-[#EE8CAE]">
                {locale === "de" ? "01 · App Store" : "01 · App Store"}
              </span>
              <h2 className="font-editorial text-2xl text-[#18181D]">
                {locale === "de" ? "Mirrie für iPhone laden" : "Download Mirrie on iPhone"}
              </h2>
              <p className="text-xs leading-relaxed text-[#6E6E7C]">
                {locale === "de"
                  ? "Installiere Mirrie auf deinem iPhone (iOS 18+), um deinen persönlichen 4-Nächte-Plan zu starten."
                  : "Install Mirrie on your iPhone (iOS 18+) to start your personalized 4-night cycle."}
              </p>
            </div>

            {qrDataUrl && (
              <div className="hidden md:flex flex-col items-center gap-2 py-4 border-t border-b border-[#18181D]/[0.07]">
                <img
                  src={qrDataUrl}
                  alt="Scan with iPhone camera to download Mirrie"
                  width={156}
                  height={156}
                  className="rounded-[16px] bg-white p-2 border border-[#18181D]/[0.07]"
                />
                <span className="font-tabular text-[11px] text-[#6E6E7C]">
                  {locale === "de" ? "Mit iPhone-Kamera scannen" : "Scan with iPhone camera"}
                </span>
              </div>
            )}

            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="lovi-secondary-btn inline-flex w-full items-center justify-center gap-2 px-4 py-3 text-sm"
            >
              <span>{locale === "de" ? "Im App Store öffnen" : "Open App Store"}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#6E6E7C]" />
            </a>
          </LoviCard>

          <LoviCard padding="md" className="flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="font-tabular text-xs font-medium text-[#5965E8]">
                  {locale === "de" ? "02 · 1-Tap Aktivierung" : "02 · 1-Tap Activation"}
                </span>
                <h2 className="font-editorial text-2xl text-[#18181D]">
                  {locale === "de" ? "In Mirrie öffnen" : "Activate in Mirrie"}
                </h2>
              </div>

              <LoviPrimaryButton href={universalLink} fullWidth size="md" data-testid="universal-link-btn">
                <Smartphone className="h-4 w-4" />
                <span>{locale === "de" ? "Mirrie Pro auf iPhone öffnen" : "Open & Activate in Mirrie"}</span>
              </LoviPrimaryButton>
            </div>

            <div className="border-t border-[#18181D]/[0.07] pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6E6E7C]">
                  {locale === "de" ? "6-Stelliger Kopplungscode" : "6-Character Pairing Code"}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  data-testid="copy-pairing-code-btn"
                  className="inline-flex items-center gap-1 rounded-full bg-[#EBE9FB] px-3 py-1 text-xs font-semibold text-[#5965E8] hover:bg-[#5965E8] hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? (locale === "de" ? "Kopiert" : "Copied") : (locale === "de" ? "Kopieren" : "Copy")}</span>
                </button>
              </div>

              <p
                data-testid="pairing-code-value"
                className="rounded-[18px] bg-[#F3F3F7] py-3 font-tabular text-3xl font-semibold tracking-[0.18em] text-[#18181D] text-center"
              >
                {pairingCode}
              </p>

              <p className="text-xs leading-relaxed text-[#6E6E7C]">
                {locale === "de"
                  ? `Hast du ${BRAND_NAME} direkt vom Homescreen geöffnet? Tippe auf „Bereits abonniert“ und gib ${pairingCode} ein.`
                  : `Opened ${BRAND_NAME} from your Home Screen? Tap "Already Subscribed" and enter ${pairingCode}.`}
              </p>
            </div>
          </LoviCard>
        </div>

        <div className="text-center text-xs text-[#6E6E7C]">
          <Link href="/cancel" className="hover:text-[#18181D] underline">
            {locale === "de" ? "Abo verwalten oder in 2 Klicks kündigen (§ 312k BGB)" : "Manage or cancel online in 2 clicks (§ 312k BGB)"}
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
