"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Smartphone, Sparkles } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/lib/i18n";
import { APP_STORE_URL, BRAND_NAME } from "@/config/brand";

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

  const universalLink = `mirrie://unlock?rc_id=${encodeURIComponent(rcAppUserId)}&code=${encodeURIComponent(pairingCode)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(pairingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.78} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14 space-y-6">
        <FrostedIridescentCard padding="lg" className="text-center space-y-4">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#B8EAD8]/40 bg-[#B8EAD8]/12 px-4 py-1.5 text-xs font-medium text-[#B8EAD8]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {locale === "de" ? "Mirrie Pro Aktiviert" : "Mirrie Pro Entitlement Active"}
            </span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl text-[#FFF6F3]">
            {locale === "de"
              ? "Willkommen im Peach Glaze Studio."
              : "Welcome to the Peach Glaze Studio."}
          </h1>

          <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#CBB2CE]">
            {locale === "de"
              ? `Dein ${planId === "annual_3999" ? "Jahresabo" : "Wochenabo"} für ${email} ist aktiv. Verbinde jetzt die native iOS App in Sekunden.`
              : `Your ${planId === "annual_3999" ? "Annual" : "Weekly"} Pro trial for ${email} is active. Connect the native iOS app below in seconds.`}
          </p>
        </FrostedIridescentCard>

        <div className="grid gap-5 md:grid-cols-2">
          {/* 1. App Store Download + Desktop QR */}
          <FrostedIridescentCard padding="md" className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <span className="font-tabular text-xs text-[#FAD4C8]">STEP 01</span>
              <h2 className="font-editorial text-2xl text-[#FFF6F3]">
                {locale === "de" ? "Mirrie für iOS laden" : "Download Mirrie for iOS"}
              </h2>
              <p className="text-xs leading-relaxed text-[#CBB2CE]">
                {locale === "de"
                  ? "Installiere Mirrie aus dem App Store oder scanne den QR-Code mit deiner iPhone-Kamera."
                  : "Install Mirrie from the App Store or scan this QR code with your iPhone camera."}
              </p>
            </div>

            {qrDataUrl && (
              <div className="hidden md:flex justify-center py-2">
                <div className="rounded-2xl border border-[#FAD4C8]/35 bg-[#1C0626]/90 p-3 shadow-lg">
                  <img
                    src={qrDataUrl}
                    alt="Scan to open Mirrie on iPhone"
                    width={148}
                    height={148}
                    className="rounded-lg"
                  />
                </div>
              </div>
            )}

            <SculptedPeachGlazeButton href={APP_STORE_URL} external fullWidth>
              <Smartphone className="h-4 w-4" />
              <span>{locale === "de" ? "Im App Store öffnen" : "Download on App Store"}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </SculptedPeachGlazeButton>
          </FrostedIridescentCard>

          {/* 2 & 3. Universal Link + 6-Char Pairing Code */}
          <FrostedIridescentCard padding="md" className="flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="font-tabular text-xs text-[#FAD4C8]">STEP 02 & 03</span>
              <h2 className="font-editorial text-2xl text-[#FFF6F3]">
                {locale === "de" ? "1-Tap iOS Freischaltung" : "1-Tap iOS Activation"}
              </h2>

              <a
                href={universalLink}
                data-testid="universal-unlock-link"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#FAD4C8]/50 bg-[#E89382]/22 px-4 py-3 text-sm font-semibold text-[#FFF6F3] hover:bg-[#E89382]/32 transition-colors"
              >
                <Sparkles className="h-4 w-4 text-[#FAD4C8]" />
                <span>{locale === "de" ? "In Mirrie App öffnen" : "Open & Unlock in Mirrie"}</span>
              </a>
            </div>

            <div className="rounded-2xl border border-[#FAD4C8]/30 bg-[#1C0626]/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#CBB2CE]">
                  {locale === "de" ? "6-Stelliger Kopplungscode" : "6-Character Pairing Code"}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  data-testid="copy-pairing-code-btn"
                  className="inline-flex items-center gap-1 rounded-full border border-[#FAD4C8]/30 px-2.5 py-1 text-[11px] text-[#FAD4C8] hover:border-[#FAD4C8]/70 cursor-pointer"
                >
                  {copied ? <Check className="h-3 w-3 text-[#B8EAD8]" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? (locale === "de" ? "Kopiert" : "Copied") : (locale === "de" ? "Kopieren" : "Copy")}</span>
                </button>
              </div>

              <p
                data-testid="pairing-code-value"
                className="font-tabular text-3xl font-semibold tracking-[0.18em] text-[#FAD4C8] text-center py-1"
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
