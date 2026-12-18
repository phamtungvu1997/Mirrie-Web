"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import Link from "next/link";
import { Check, Copy, ExternalLink, Smartphone } from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { MirriePearlOrb } from "@/components/lovi/MirriePearlOrb";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/lib/i18n";
import {
  BRAND_NAME,
  HAS_LIVE_APP_STORE,
  LIVE_APP_STORE_URL,
  PLANS,
  type PlanId,
} from "@/config/brand";

interface WelcomeBridgeProps {
  pairingCode: string;
  rcAppUserId: string;
  planId: string;
  email: string;
  qrDataUrl: string;
  qrTargetUrl: string;
  isVerifiedSession?: boolean;
}

export function WelcomeBridge({
  pairingCode,
  rcAppUserId,
  planId,
  email,
  qrDataUrl,
  qrTargetUrl,
  isVerifiedSession = false,
}: WelcomeBridgeProps) {
  const { locale } = useI18n();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [clientQrTargetUrl, setClientQrTargetUrl] = useState(qrTargetUrl);
  const [clientQrDataUrl, setClientQrDataUrl] = useState(qrDataUrl);

  // On preview deployments the server-rendered QR points at the production origin.
  // Re-point it to the current origin on the client so the QR and copied link match this deployment.
  useEffect(() => {
    if (HAS_LIVE_APP_STORE) return;
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || "https://mirrie-web.vercel.app";
    let path = "";
    try {
      const parsed = new URL(qrTargetUrl);
      path = parsed.pathname + parsed.search + parsed.hash;
    } catch {
      return;
    }
    const nextTarget = origin + path;
    if (nextTarget === qrTargetUrl) return;
    setClientQrTargetUrl(nextTarget);
    let cancelled = false;
    QRCode.toDataURL(nextTarget, {
      margin: 1,
      width: 160,
      color: { dark: "#18181D", light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setClientQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [qrTargetUrl]);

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

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(clientQrTargetUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(true);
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

          {isVerifiedSession ? (
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#ECF9F1] px-3.5 py-1.5 font-tabular text-xs font-medium text-[#3FA66C]">
              <Check className="h-3.5 w-3.5" />
              <span>
                {locale === "de" ? "Mirrie Pro ist aktiv" : "Mirrie Pro Active"}
              </span>
            </div>
          ) : (
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#F3F3F7] px-3.5 py-1.5 font-tabular text-xs font-medium text-[#6E6E7C]">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#8D8D9B]" />
              <span>{locale === "de" ? "Vorschau-Ansicht" : "Preview Session"}</span>
            </div>
          )}

          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.08] text-[#18181D]">
            {locale === "de" ? "Willkommen bei Mirrie." : "Welcome to Mirrie Pro."}
          </h1>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6E6E7C]">
            {!isVerifiedSession ? (
              locale === "de" ? (
                "Vorschau deiner iPhone-Aktivierung nach dem Checkout. Starte das Routine-Quiz für deinen persönlichen Kopplungscode."
              ) : (
                "Preview of your post-checkout iPhone activation screen. Complete the routine quiz to receive your personal pairing code."
              )
            ) : locale === "de" ? (
              <>
                Dein Zugang ({plan.nameDe}) für{" "}
                <strong className="font-semibold text-[#18181D] break-all">{email}</strong> ist
                aktiv. Verbinde jetzt dein iPhone, um deinen persönlichen 4-Nächte-Plan zu starten.
              </>
            ) : (
              <>
                Your {plan.nameEn} access for{" "}
                <strong className="font-semibold text-[#18181D] break-all">{email}</strong> is
                active. Connect your iPhone below to start your personal 4-night plan.
              </>
            )}
          </p>
        </LoviCard>

        <div className="grid gap-5 md:grid-cols-2">
          {/* Card 1: iPhone Setup / QR */}
          <LoviCard padding="lg" className="flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <p className="font-tabular text-xs font-medium text-[#C8537B]">
                {HAS_LIVE_APP_STORE
                  ? locale === "de"
                    ? "01 · App Store"
                    : "01 · App Store"
                  : locale === "de"
                  ? "01 · iPhone-Zugang"
                  : "01 · iPhone Access"}
              </p>
              <h2 className="font-editorial text-2xl text-[#18181D]">
                {locale === "de" ? "Auf dem iPhone öffnen" : "Open on your iPhone"}
              </h2>
              <p className="text-xs leading-relaxed text-[#6E6E7C]">
                {HAS_LIVE_APP_STORE
                  ? locale === "de"
                    ? "Installiere Mirrie auf deinem iPhone (iOS 18+), um deinen persönlichen 4-Nächte-Plan zu starten."
                    : "Install Mirrie on your iPhone (iOS 18+) to start your personal 4-night schedule."
                  : locale === "de"
                  ? "Scanne den Code mit deiner iPhone-Kamera, um diesen Aktivierungs-Link direkt auf deinem iPhone zu öffnen."
                  : "Scan with your iPhone camera to open this activation link directly on your iPhone."}
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 border-y border-[#18181D]/[0.07] py-5">
              {clientQrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={clientQrDataUrl}
                  alt={locale === "de" ? "QR-Code für Mirrie auf dem iPhone" : "QR code for Mirrie on iPhone"}
                  width={160}
                  height={160}
                  className="rounded-2xl"
                />
              ) : null}
              <span className="font-tabular text-[11px] text-[#8D8D9B]">
                {locale === "de" ? "Mit iPhone-Kamera scannen" : "Scan with iPhone camera"}
              </span>
            </div>

            {HAS_LIVE_APP_STORE ? (
              <a
                href={LIVE_APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="lovi-secondary-btn inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm"
              >
                <span>{locale === "de" ? "Im App Store öffnen" : "Open App Store"}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#6E6E7C]" />
              </a>
            ) : (
              <button
                type="button"
                onClick={handleCopyLink}
                className="lovi-secondary-btn inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm cursor-pointer"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-[#3FA66C]" /> : <Copy className="h-3.5 w-3.5 text-[#6E6E7C]" />}
                <span>
                  {copiedLink
                    ? locale === "de"
                      ? "Link kopiert"
                      : "Link copied"
                    : locale === "de"
                    ? "iPhone-Link kopieren"
                    : "Copy iPhone Link"}
                </span>
              </button>
            )}
          </LoviCard>

          {/* Card 2: 1-Tap Activation & Pairing Code */}
          <LoviCard padding="lg" className="flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="font-tabular text-xs font-medium text-[#5965E8]">
                  {locale === "de" ? "02 · 1-Tap Aktivierung" : "02 · 1-Tap Activation"}
                </p>
                <h2 className="font-editorial text-2xl text-[#18181D]">
                  {locale === "de" ? "In Mirrie freischalten" : "Activate inside Mirrie"}
                </h2>
                <p className="text-xs leading-relaxed text-[#6E6E7C]">
                  {locale === "de"
                    ? "Tippe auf deinem iPhone auf den Button oder gib deinen persönlichen 6-stelligen Kopplungscode in der App ein."
                    : "Tap the button on your iPhone, or enter your personal 6-character pairing code inside the app."}
                </p>
              </div>

              <LoviPrimaryButton href={universalLink} fullWidth size="md">
                <Smartphone className="h-4 w-4" />
                <span>{locale === "de" ? "Mirrie Pro auf iPhone öffnen" : "Open Mirrie Pro on iPhone"}</span>
              </LoviPrimaryButton>

              <ul className="space-y-1.5 pt-1 text-xs text-[#6E6E7C]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#3FA66C]" />
                  <span>
                    {locale === "de"
                      ? "Dein 4-Nächte-Plan & alle Wirkstoff-Regeln sind gespeichert"
                      : "Your 4-night plan & active rules are saved"}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#3FA66C]" />
                  <span>
                    {locale === "de"
                      ? "Jederzeit in 2 Klicks online kündbar (§ 312k BGB)"
                      : "Cancel anytime online in 2 clicks (§ 312k BGB)"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="space-y-3 border-t border-[#18181D]/[0.07] pt-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6E6E7C]">
                  {locale === "de" ? "6-stelliger Kopplungscode" : "6-Character Pairing Code"}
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
