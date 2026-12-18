"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  AlertTriangle,
  ShieldCheck,
  Lock,
  RefreshCw,
  Droplets,
  Wind,
  Hand,
} from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { MirriePearlOrb } from "@/components/lovi/MirriePearlOrb";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
import { SlideToCommit } from "@/components/lovi/SlideToCommit";
import { useI18n } from "@/lib/i18n";
import { BRAND_NAME, PLANS, type PlanId } from "@/config/brand";
import { buildFourNightCycle, type BeautyDomain, type NightCyclePlan } from "@/lib/routine-and-ingredient-engine";

const DOMAIN_OPTIONS: {
  id: BeautyDomain;
  labelEn: string;
  labelDe: string;
  subEn: string;
  subDe: string;
}[] = [
  {
    id: "skincare",
    labelEn: "Skincare Cycling",
    labelDe: "Skincare-Cycling",
    subEn: "AM/PM actives, conflict checks & SPF",
    subDe: "AM/PM Wirkstoffe, Konflikt-Check & SPF",
  },
  {
    id: "hair",
    labelEn: "Hair Wash-Day",
    labelDe: "Hair Wash-Day",
    subEn: "Scalp oils, bond masks & wait timers",
    subDe: "Kopfhaut-Öle, Bond-Masken & Timer",
  },
  {
    id: "nails",
    labelEn: "At-Home Nails",
    labelDe: "At-Home Nägel",
    subEn: "BIAB apex prep & 10s/60s LED cures",
    subDe: "BIAB Apex-Prep & 10s/60s LED-Cures",
  },
];

const GOAL_OPTIONS = [
  {
    id: "glass-skin",
    labelEn: "Clear, Even Texture",
    labelDe: "Klare, ebenmäßige Textur",
    subEn: "Smooth skin finish without over-exfoliating",
    subDe: "Glatte Textur ohne Überreizung",
  },
  {
    id: "barrier-calm",
    labelEn: "Barrier Calm & Recovery",
    labelDe: "Barriere-Ruhe & Erholung",
    subEn: "End stinging, flaking, and redness",
    subDe: "Schluss mit Brennen, Trockenheit & Rötungen",
  },
  {
    id: "pore-clarity",
    labelEn: "Pore Clarity & Balance",
    labelDe: "Porenklärung & Balance",
    subEn: "Keep BHA and retinoids cleanly spaced",
    subDe: "BHA & Retinoide sauber trennen",
  },
  {
    id: "firm-glow",
    labelEn: "Even Tone & Bounce",
    labelDe: "Ebenmäßiger Teint & Spannkraft",
    subEn: "Peptides, Vitamin C, and daily SPF harmony",
    subDe: "Peptide, Vitamin C & SPF im Einklang",
  },
];

const SENSITIVITY_OPTIONS = [
  {
    id: "resilient",
    labelEn: "Resilient",
    labelDe: "Robust",
    subEn: "Handles actives well when evenly paced",
    subDe: "Verträgt Wirkstoffe bei gutem Rhythmus",
  },
  {
    id: "combination",
    labelEn: "Combination / Seasonal",
    labelDe: "Mischhaut / Saisonal",
    subEn: "Occasionally tight around nose or cheeks",
    subDe: "Gelegentlich trocken an Wangen oder Nase",
  },
  {
    id: "reactive",
    labelEn: "Reactive / Easily Stung",
    labelDe: "Reaktiv / Schnell gereizt",
    subEn: "Needs ceramide buffering & extra recovery nights",
    subDe: "Braucht Ceramid-Puffer & Erholungsnächte",
  },
];

const ACTIVE_CHOICES = [
  { id: "retinol", label: "Retinol / Retinal" },
  { id: "glycolic-acid", label: "Glycolic / Lactic AHA" },
  { id: "salicylic-acid", label: "Salicylic Acid (BHA)" },
  { id: "vitamin-c", label: "Vitamin C (L-Ascorbic)" },
  { id: "niacinamide", label: "Niacinamide" },
  { id: "copper-peptides", label: "Copper Peptides" },
  { id: "azelaic-acid", label: "Azelaic Acid" },
  { id: "benzoyl-peroxide", label: "Benzoyl Peroxide" },
  { id: "ceramides", label: "Ceramides & Barrier Cream" },
];

function DomainIcon({ id }: { id: BeautyDomain }) {
  if (id === "skincare") return <Droplets className="h-5 w-5" />;
  if (id === "hair") return <Wind className="h-5 w-5" />;
  return <Hand className="h-5 w-5" />;
}

function ConversationalPrompt({
  question,
  subtitle,
}: {
  question: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <MirriePearlOrb size="sm" className="mt-1" />
      <div className="flex-1 rounded-[24px] rounded-tl-[8px] border border-[#18181D]/[0.055] bg-white px-5 py-4 shadow-[0_6px_20px_rgba(23,23,27,0.04)] space-y-1">
        <h1 className="font-editorial text-2xl sm:text-[1.75rem] leading-[1.15] text-[#18181D]">
          {question}
        </h1>
        {subtitle && <p className="text-xs sm:text-sm leading-relaxed text-[#6E6E7C]">{subtitle}</p>}
      </div>
    </div>
  );
}

function formatEur(amount: number, locale: "en" | "de", decimals = 2): string {
  const formatted = decimals === 0 ? String(Math.round(amount)) : amount.toFixed(decimals);
  return locale === "de" ? `${formatted.replace(".", ",")} €` : `€${formatted}`;
}

export function QuizFunnel() {
  const { locale, toggleLocale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [demoFixed, setDemoFixed] = useState(false);
  const [selectedDomains, setSelectedDomains] = useState<BeautyDomain[]>(["skincare", "hair"]);
  const [primaryGoal, setPrimaryGoal] = useState("glass-skin");
  const [sensitivityLevel, setSensitivityLevel] = useState("combination");
  const [ownedActives, setOwnedActives] = useState<string[]>([
    "retinol",
    "glycolic-acid",
    "niacinamide",
    "ceramides",
  ]);
  const [shelfBottleCount, setShelfBottleCount] = useState(9);

  const [quizSessionId, setQuizSessionId] = useState<string | null>(null);
  const [recommendedSchedule, setRecommendedSchedule] = useState<NightCyclePlan[]>([]);

  const [freeTrialEnabled, setFreeTrialEnabled] = useState(true);
  const [planId, setPlanId] = useState<PlanId>("annual_3999");
  const [email, setEmail] = useState("");
  const [waiverAccepted, setWaiverAccepted] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    const preloaded = searchParams.get("actives");
    if (preloaded) {
      const parsed = preloaded
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsed.length > 0) {
        setOwnedActives((prev) => Array.from(new Set([...parsed, ...prev])));
      }
    }
  }, [searchParams]);

  const estimatedWasteEur = Math.round(shelfBottleCount * 24);

  useEffect(() => {
    if (step !== 7) return;
    let cancelled = false;

    const saveAndAdvance = async () => {
      try {
        const res = await fetch("/api/quiz/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            selectedDomains,
            primaryGoal,
            sensitivityLevel,
            ownedActives,
            shelfBottleCount,
            estimatedShelfWasteEur: estimatedWasteEur,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          sessionId?: string;
          recommendedSchedule?: NightCyclePlan[];
        };
        if (!cancelled && data.ok && data.sessionId) {
          setQuizSessionId(data.sessionId);
          setRecommendedSchedule(data.recommendedSchedule ?? buildFourNightCycle(ownedActives, locale));
        }
      } catch {
        // Keep local fallback schedule
      }
      await new Promise((r) => setTimeout(r, 950));
      if (!cancelled) setStep(8);
    };

    void saveAndAdvance();
    return () => {
      cancelled = true;
    };
  }, [step, locale, selectedDomains, primaryGoal, sensitivityLevel, ownedActives, shelfBottleCount, estimatedWasteEur]);

  function toggleDomain(id: BeautyDomain) {
    setSelectedDomains((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((d) => d !== id);
      }
      return [...prev, id];
    });
  }

  function toggleActive(id: string) {
    setOwnedActives((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError(null);
    if (!email.trim() || !email.includes("@")) {
      setCheckoutError(
        locale === "de" ? "Bitte gib eine gültige E-Mail-Adresse ein." : "Please enter a valid email address."
      );
      return;
    }
    if (!waiverAccepted) {
      setCheckoutError(
        locale === "de"
          ? "Bitte bestätige die Zustimmung gemäß § 356 Abs. 5 BGB für den sofortigen digitalen Zugang."
          : "Please confirm the § 356 Abs. 5 BGB digital content withdrawal consent to start immediately."
      );
      return;
    }

    setCheckoutBusy(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizSessionId: quizSessionId ?? undefined,
          email: email.trim(),
          planId,
          freeTrialEnabled,
          withdrawalWaiverAccepted: true,
          locale,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !data.url) {
        setCheckoutError(data.error ?? "Checkout could not be started.");
        setCheckoutBusy(false);
        return;
      }
      if (data.url.startsWith("/")) {
        router.push(data.url);
      } else {
        window.location.href = data.url;
      }
    } catch {
      setCheckoutError(locale === "de" ? "Netzwerkfehler beim Checkout." : "Network error starting checkout.");
      setCheckoutBusy(false);
    }
  }

  const progressPct = Math.round((step / 8) * 100);
  const scheduleToDisplay = buildFourNightCycle(ownedActives, locale);

  return (
    <div className="relative min-h-screen flex flex-col">
      <MorningAuraCanvas warmth={0.4 + step * 0.07} />

      {/* Calm Distraction-Free Progress Header */}
      <header className="sticky top-0 z-30 bg-[#F7F7FA]/85 backdrop-blur-xl border-b border-[#18181D]/[0.06]">
        <div className="mx-auto max-w-lg px-4 pt-3.5 pb-3">
          <div className="flex items-center justify-between mb-3">
            {step > 1 && step < 7 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#6E6E7C] border border-[#18181D]/[0.06] hover:text-[#18181D] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{locale === "de" ? "Zurück" : "Back"}</span>
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src="/mirrie-icon-glaze.webp"
                  alt={BRAND_NAME}
                  width={26}
                  height={26}
                  className="rounded-[8px] border border-[#18181D]/[0.08]"
                />
                <span className="font-editorial text-lg text-[#18181D]">{BRAND_NAME}</span>
              </Link>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleLocale}
                aria-label="Switch language"
                className="rounded-full border border-[#18181D]/[0.08] bg-white px-2.5 py-1 font-tabular text-[11px] font-medium text-[#6E6E7C] hover:text-[#18181D] cursor-pointer"
              >
                {locale.toUpperCase()}
              </button>
              <span className="font-tabular text-xs font-medium text-[#6E6E7C]" data-testid="quiz-step-indicator">
                {step} / 8
              </span>
            </div>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#18181D]/[0.07]">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, #5965E8 0%, #EE8CAE 100%)",
              }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
            />
          </div>
        </div>
      </header>

      {/* Mobile-First Conversational Stage */}
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6 flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {/* STEP 1: Live Ritual Film + Viral Routine Rescue Preview */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <ConversationalPrompt
                question={
                  locale === "de"
                    ? "Lass uns deine Pflege beruhigen."
                    : "Let's bring calm to your routine."
                }
                subtitle={
                  locale === "de"
                    ? "Sieh dir kurz an, wie Mirrie reizende Kombinationen aus einem Video in 4 sanfte Nächte verwandelt."
                    : "Watch how Mirrie turns a clashing saved video into a gentle 4-night rhythm."
                }
              />

              {/* Autoplaying Filmed Skincare Ritual Loop */}
              <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-[26px] border border-[#18181D]/[0.06] bg-[#F3F3F7] shadow-[0_10px_28px_rgba(23,23,27,0.06)]">
                <video
                  src="/mirrie-onboarding-ritual.mp4"
                      poster="/mirrie-onboarding-poster.webp"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(24,24,29,0.02) 35%, rgba(24,24,29,0.44) 100%)",
                  }}
                />
                <div className="absolute inset-x-4 bottom-3.5 flex items-center justify-between text-white">
                  <span className="font-tabular text-xs font-medium text-white/90">
                    tiktok.com/@glassskin.pm
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      demoFixed ? "bg-[#ECF9F1] text-[#3FA66C]" : "bg-[#FFF0EE] text-[#D96052]"
                    }`}
                  >
                    {demoFixed
                      ? locale === "de"
                        ? "Entschärft · 4 Nächte"
                        : "Calm · 4 Nights"
                      : locale === "de"
                      ? "1 Konflikt erkannt"
                      : "1 Clash Found"}
                  </span>
                </div>
              </div>

              <LoviCard padding="md" className="space-y-4">
                {!demoFixed ? (
                  <div className="space-y-3.5">
                    <div className="flex items-start gap-2.5 border-l-2 border-[#D96052]/70 pl-3.5 py-1 text-xs leading-relaxed text-[#18181D]">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#D96052] mt-0.5" />
                      <span>
                        {locale === "de"
                          ? "7% Glykolsäure + 0.5% Retinol am selben Abend belasten deine Hautbarriere unnötig."
                          : "7% Glycolic Acid + 0.5% Retinol on the same night stresses your skin barrier."}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDemoFixed(true)}
                      className="w-full rounded-full border border-[#5965E8]/25 bg-[#EBE9FB]/60 py-2.5 text-xs font-semibold text-[#5965E8] hover:bg-[#EBE9FB] transition-colors cursor-pointer"
                    >
                      {locale === "de" ? "Mit 1 Tippen beruhigen" : "Tap to space into 4 calm nights"}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#3FA66C]">
                      <ShieldCheck className="h-4 w-4" />
                      <span>
                        {locale === "de"
                          ? "Sauber auf 4 ruhige Nächte verteilt:"
                          : "Spaced into 4 calm nights:"}
                      </span>
                    </div>
                    <div className="divide-y divide-[#18181D]/[0.06] text-xs">
                      <div className="flex justify-between py-2">
                        <span className="font-semibold text-[#18181D]">
                          {locale === "de" ? "Nacht 1 · Peeling" : "Night 1 · Exfoliate"}
                        </span>
                        <span className="text-[#6E6E7C]">7% Glycolic + Ceramides</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="font-semibold text-[#18181D]">
                          {locale === "de" ? "Nacht 2 · Retinoid" : "Night 2 · Retinoid"}
                        </span>
                        <span className="text-[#6E6E7C]">0.5% Retinol + Niacinamide</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="font-semibold text-[#18181D]">
                          {locale === "de" ? "Nächte 3–4 · Erholung" : "Nights 3–4 · Recovery"}
                        </span>
                        <span className="text-[#6E6E7C]">Hyaluronic + Barrier Cream</span>
                      </div>
                    </div>
                  </div>
                )}
              </LoviCard>

              <LoviPrimaryButton
                fullWidth
                size="lg"
                onClick={() => setStep(2)}
                data-testid="quiz-next-btn"
              >
                <span>{locale === "de" ? "Meinen Plan erstellen" : "Build my personal plan"}</span>
                <ArrowRight className="h-4 w-4" />
              </LoviPrimaryButton>
            </motion.div>
          )}

          {/* STEP 2: Domains */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <ConversationalPrompt
                question={
                  locale === "de"
                    ? "Welche Routinen möchtest du ordnen?"
                    : "Which routines would you like to organize?"
                }
                subtitle={
                  locale === "de" ? "Du kannst mehrere auswählen." : "Select as many as fit your week."
                }
              />

              <div className="space-y-3">
                {DOMAIN_OPTIONS.map((opt) => {
                  const selected = selectedDomains.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleDomain(opt.id)}
                      className={`w-full flex items-center justify-between gap-4 rounded-[26px] bg-white p-5 text-left transition-all cursor-pointer border ${
                        selected
                          ? "border-[#5965E8] shadow-[0_8px_24px_rgba(89,101,232,0.12)]"
                          : "border-[#18181D]/[0.06] shadow-[0_4px_16px_rgba(23,23,27,0.03)] hover:border-[#5965E8]/35"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors ${
                            selected ? "bg-[#EBE9FB] text-[#5965E8]" : "bg-[#F3F3F7] text-[#6E6E7C]"
                          }`}
                        >
                          <DomainIcon id={opt.id} />
                        </span>
                        <div>
                          <p className="text-sm sm:text-base font-semibold text-[#18181D]">
                            {locale === "de" ? opt.labelDe : opt.labelEn}
                          </p>
                          <p className="text-xs text-[#6E6E7C]">
                            {locale === "de" ? opt.subDe : opt.subEn}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? "border-[#5965E8] bg-[#5965E8] text-white"
                            : "border-[#18181D]/20 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <LoviPrimaryButton
                fullWidth
                size="lg"
                onClick={() => setStep(3)}
                data-testid="quiz-next-btn"
              >
                <span>{locale === "de" ? "Weiter" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </LoviPrimaryButton>
            </motion.div>
          )}

          {/* STEP 3: Goal */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <ConversationalPrompt
                question={
                  locale === "de"
                    ? "Was wünschst du dir für deine Haut?"
                    : "What is your primary finish & barrier goal?"
                }
              />

              <div className="space-y-3">
                {GOAL_OPTIONS.map((opt) => {
                  const selected = primaryGoal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrimaryGoal(opt.id)}
                      className={`w-full flex items-center justify-between gap-4 rounded-[26px] bg-white p-5 text-left transition-all cursor-pointer border ${
                        selected
                          ? "border-[#5965E8] shadow-[0_8px_24px_rgba(89,101,232,0.12)]"
                          : "border-[#18181D]/[0.06] shadow-[0_4px_16px_rgba(23,23,27,0.03)] hover:border-[#5965E8]/35"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm sm:text-base font-semibold text-[#18181D]">
                          {locale === "de" ? opt.labelDe : opt.labelEn}
                        </p>
                        <p className="text-xs text-[#6E6E7C]">
                          {locale === "de" ? opt.subDe : opt.subEn}
                        </p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? "border-[#5965E8] bg-[#5965E8] text-white"
                            : "border-[#18181D]/20 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <LoviPrimaryButton
                fullWidth
                size="lg"
                onClick={() => setStep(4)}
                data-testid="quiz-next-btn"
              >
                <span>{locale === "de" ? "Weiter" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </LoviPrimaryButton>
            </motion.div>
          )}

          {/* STEP 4: Sensitivity */}
          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <ConversationalPrompt
                question={
                  locale === "de"
                    ? "Wie empfindlich reagiert deine Haut?"
                    : "How quickly does your skin feel sensitized?"
                }
              />

              <div className="space-y-3">
                {SENSITIVITY_OPTIONS.map((opt) => {
                  const selected = sensitivityLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSensitivityLevel(opt.id)}
                      className={`w-full flex items-center justify-between gap-4 rounded-[26px] bg-white p-5 text-left transition-all cursor-pointer border ${
                        selected
                          ? "border-[#5965E8] shadow-[0_8px_24px_rgba(89,101,232,0.12)]"
                          : "border-[#18181D]/[0.06] shadow-[0_4px_16px_rgba(23,23,27,0.03)] hover:border-[#5965E8]/35"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm sm:text-base font-semibold text-[#18181D]">
                          {locale === "de" ? opt.labelDe : opt.labelEn}
                        </p>
                        <p className="text-xs text-[#6E6E7C]">
                          {locale === "de" ? opt.subDe : opt.subEn}
                        </p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          selected
                            ? "border-[#5965E8] bg-[#5965E8] text-white"
                            : "border-[#18181D]/20 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <LoviPrimaryButton
                fullWidth
                size="lg"
                onClick={() => setStep(5)}
                data-testid="quiz-next-btn"
              >
                <span>{locale === "de" ? "Weiter" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </LoviPrimaryButton>
            </motion.div>
          )}

          {/* STEP 5: Owned Actives */}
          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <ConversationalPrompt
                question={
                  locale === "de"
                    ? "Welche Wirkstoffe stehen schon in deinem Bad?"
                    : "Which actives are already on your shelf?"
                }
                subtitle={
                  locale === "de"
                    ? "Mirrie nutzt genau diese Produkte, statt dir neue aufzudrängen."
                    : "Mirrie schedules what you already own instead of pushing new bottles."
                }
              />

              <LoviCard padding="md">
                <div className="flex flex-wrap gap-2.5">
                  {ACTIVE_CHOICES.map((choice) => {
                    const selected = ownedActives.includes(choice.id);
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => toggleActive(choice.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                          selected
                            ? "border-[#5965E8] bg-[#EBE9FB] text-[#5965E8]"
                            : "border-[#18181D]/[0.08] bg-[#F7F7FA] text-[#6E6E7C] hover:border-[#5965E8]/40 hover:text-[#18181D]"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" />}
                        <span>{choice.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LoviCard>

              <LoviPrimaryButton
                fullWidth
                size="lg"
                onClick={() => setStep(6)}
                data-testid="quiz-next-btn"
              >
                <span>{locale === "de" ? "Weiter" : "Continue"}</span>
                <ArrowRight className="h-4 w-4" />
              </LoviPrimaryButton>
            </motion.div>
          )}

          {/* STEP 6: Vanity-Shelf Slider + Slide-to-Commit */}
          {step === 6 && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <ConversationalPrompt
                question={
                  locale === "de"
                    ? "Wie viele Flaschen stehen halb genutzt im Schrank?"
                    : "How many half-used bottles are sitting on your shelf?"
                }
              />

              <LoviCard padding="lg" className="space-y-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#6E6E7C]">
                    {locale === "de" ? "Produkte im Bad" : "Bottles on shelf"}
                  </span>
                  <span className="font-tabular text-3xl font-semibold text-[#18181D]">
                    {shelfBottleCount}
                  </span>
                </div>

                <input
                  type="range"
                  min={2}
                  max={30}
                  value={shelfBottleCount}
                  onChange={(e) => setShelfBottleCount(Number(e.target.value))}
                  aria-label="Bottles on shelf"
                  className="lovi-slider"
                />

                <div className="border-t border-[#18181D]/[0.07] pt-4 flex items-baseline justify-between">
                  <span className="text-xs sm:text-sm text-[#6E6E7C]">
                    {locale === "de" ? "Geschätzter Regalwert" : "Estimated shelf value"}
                  </span>
                  <span className="font-tabular text-xl font-semibold text-[#5965E8]">
                    {formatEur(estimatedWasteEur, locale, 0)}
                  </span>
                </div>
              </LoviCard>

              <div className="space-y-2">
                <SlideToCommit
                  data-testid="quiz-next-btn"
                  label={
                    locale === "de" ? "Wischen für meinen 4-Nächte-Plan" : "Slide to build my calm plan"
                  }
                  committedLabel={
                    locale === "de" ? "Plan wird erstellt…" : "Creating your plan…"
                  }
                  onCommit={() => setStep(7)}
                />
                <p className="text-center text-[11px] text-[#8D8D9B]">
                  {locale === "de"
                    ? "Wischen oder tippen zum Fortfahren"
                    : "Slide or tap to continue"}
                </p>
              </div>
            </motion.div>
          )}

          {/* STEP 7: Calm Pearl Calibration */}
          {step === 7 && (
            <motion.div
              key="step-7"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="my-auto py-16 flex flex-col items-center text-center space-y-6"
            >
              <MirriePearlOrb size="lg" />
              <div className="space-y-2 max-w-xs">
                <h2 className="font-editorial text-3xl text-[#18181D]">
                  {locale === "de" ? "Dein Plan entsteht…" : "Shaping your rhythm…"}
                </h2>
                <p className="text-sm text-[#6E6E7C]">
                  {locale === "de"
                    ? "64 Wirkstoff-Regeln werden geprüft und auf 4 sanfte Nächte verteilt."
                    : "Checking 64 active rules and pacing your bottles across 4 calm nights."}
                </p>
              </div>
            </motion.div>
          )}

          {/* STEP 8: Serene Lovi-Style White Paywall */}
          {step === 8 && (
            <motion.div
              key="step-8"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 pb-8"
            >
              <div className="text-center space-y-2">
                <div className="mx-auto flex justify-center">
                  <MirriePearlOrb size="sm" />
                </div>
                <h1 className="font-editorial text-3xl sm:text-4xl leading-[1.1] text-[#18181D]">
                  {locale === "de"
                    ? "Dein persönlicher 4-Nächte-Plan ist bereit."
                    : "Your calm 4-night plan is ready."}
                </h1>
                <p className="text-sm text-[#6E6E7C]">
                  {locale === "de"
                    ? `Nutzt deine ${shelfBottleCount} Produkte (ca. ${formatEur(estimatedWasteEur, "de", 0)}) ohne Konflikte.`
                    : `Organizes your ${shelfBottleCount} bottles (~${formatEur(estimatedWasteEur, "en", 0)}) without clashes.`}
                </p>
              </div>

              {/* Clean Full-Width Hairline 4-Night Ledger (Zero Truncation) */}
              <LoviCard padding="md" className="divide-y divide-[#18181D]/[0.07]">
                {scheduleToDisplay.map((night) => (
                  <div key={night.night} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="shrink-0 whitespace-nowrap font-tabular text-xs font-semibold text-[#5965E8]">
                        {night.label}
                      </span>
                      <span className="text-right text-xs font-semibold text-[#18181D]">{night.focus}</span>
                    </div>
                    <p className="text-xs text-[#6E6E7C] leading-relaxed">
                      {night.steps.join(" · ")}
                    </p>
                  </div>
                ))}
              </LoviCard>

              {/* Free Trial Enabled Toggle (Lovi Signature Pattern) */}
              <div className="flex items-center justify-between rounded-[22px] bg-white px-5 py-3.5 border border-[#18181D]/[0.06] shadow-[0_4px_14px_rgba(23,23,27,0.03)]">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[#18181D]">
                    {locale === "de" ? "3 Tage kostenlos testen" : "Free Trial Enabled"}
                  </p>
                  <p className="text-xs text-[#6E6E7C]">
                    {freeTrialEnabled
                      ? locale === "de"
                        ? "Heute 0 € · Erinnerung an Tag 2"
                        : "€0 due today · Reminder on Day 2"
                      : locale === "de"
                      ? "Direktstart heute · Jederzeit in 2 Klicks kündbar"
                      : "Billed today · Cancel anytime in 2 clicks"}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={freeTrialEnabled}
                  onClick={() => setFreeTrialEnabled((v) => !v)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    freeTrialEnabled ? "bg-[#5965E8]" : "bg-[#18181D]/15"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      freeTrialEnabled ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Hairline 3-Node Trial Timeline */}
              {freeTrialEnabled && (
                <div className="border-y border-[#18181D]/[0.07] py-4 space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#5965E8]" />
                    <p className="text-[#18181D]">
                      <strong className="font-semibold">
                        {locale === "de" ? "Heute (0 €):" : "Today (€0):"}
                      </strong>{" "}
                      <span className="text-[#6E6E7C]">
                        {locale === "de"
                          ? "Voller Zugang zu Mirrie Pro auf deinem iPhone."
                          : "Full access to Mirrie Pro on your iPhone."}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#EE8CAE]" />
                    <p className="text-[#18181D]">
                      <strong className="font-semibold">
                        {locale === "de" ? "Tag 2:" : "Day 2:"}
                      </strong>{" "}
                      <span className="text-[#6E6E7C]">
                        {locale === "de"
                          ? "Freundliche E-Mail-Erinnerung vor Ende der Testphase."
                          : "Friendly email reminder before your trial ends."}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#3FA66C]" />
                    <p className="text-[#18181D]">
                      <strong className="font-semibold">
                        {locale === "de" ? "Tag 3:" : "Day 3:"}
                      </strong>{" "}
                      <span className="text-[#6E6E7C]">
                        {locale === "de"
                          ? "Verlängert sich nur, wenn du nicht vorher in 2 Klicks online kündigst."
                          : "Renews only if you haven't canceled online in 2 clicks."}
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {/* Plan Selection + Checkout Form */}
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="space-y-3">
                  {(["annual_3999", "weekly_trial_599"] as PlanId[]).map((id) => {
                    const p = PLANS[id];
                    const selected = planId === id;
                    const isAnnual = id === "annual_3999";
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPlanId(id)}
                        data-testid={`plan-${id}`}
                        className={`relative w-full flex items-center justify-between gap-3 rounded-[24px] bg-white p-4 sm:p-5 text-left transition-all cursor-pointer border ${
                          selected
                            ? "border-[#5965E8] shadow-[0_8px_24px_rgba(89,101,232,0.14)]"
                            : "border-[#18181D]/[0.07] hover:border-[#5965E8]/35"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected ? "border-[#5965E8] bg-[#5965E8] text-white" : "border-[#18181D]/20"
                            }`}
                          >
                            {selected && <Check className="h-3 w-3 stroke-[2.5]" />}
                          </span>
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#18181D]">
                                {locale === "de" ? p.nameDe : p.nameEn}
                              </span>
                              {isAnnual && (
                                <span className="text-[11px] font-medium text-[#C8537B]">
                                  {locale === "de" ? "Bester Wert" : "Best offer"}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#6E6E7C]">
                              {freeTrialEnabled
                                ? isAnnual
                                  ? locale === "de"
                                    ? "3 Tage gratis, dann 39,99 €/Jahr"
                                    : "3-day free trial, then €39.99/year"
                                  : locale === "de"
                                  ? "3 Tage gratis, dann 5,99 €/Woche"
                                  : "3-day free trial, then €5.99/week"
                                : isAnnual
                                ? locale === "de"
                                  ? "39,99 €/Jahr · heute fällig"
                                  : "€39.99/year · billed today"
                                : locale === "de"
                                ? "5,99 €/Woche · heute fällig"
                                : "€5.99/week · billed today"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-tabular text-base font-semibold text-[#18181D]">
                            {formatEur(p.weeklyEquivalentEur, locale)}
                          </p>
                          <p className="text-[11px] text-[#6E6E7C]">
                            {locale === "de" ? "/ Woche" : "/ week"}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Email Input */}
                <div className="space-y-1.5">
                  <label htmlFor="checkout-email" className="text-xs font-medium text-[#6E6E7C]">
                    {locale === "de" ? "E-Mail für iPhone-Aktivierungscode" : "Email for iPhone pairing code"}
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="checkout-email-input"
                    placeholder="clara@mirrie.app"
                    className="lovi-input w-full px-4 py-3.5 text-sm"
                  />
                </div>

                {/* § 356 Abs. 5 BGB Consent Checkbox */}
                <label className="flex items-start gap-3 rounded-[18px] bg-white p-3.5 border border-[#18181D]/[0.06] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={waiverAccepted}
                    onChange={(e) => setWaiverAccepted(e.target.checked)}
                    data-testid="bgb-waiver-checkbox"
                    className="mt-0.5 h-4 w-4 rounded accent-[#5965E8] shrink-0"
                  />
                  <span className="text-[11px] leading-relaxed text-[#6E6E7C]">
                    {locale === "de"
                      ? "Ich stimme ausdrücklich zu, dass Mirrie vor Ablauf der Widerrufsfrist mit der Ausführung beginnt, und bestätige meine Kenntnis, dass mein Widerrufsrecht mit Beginn der Ausführung erlischt (§ 356 Abs. 5 BGB)."
                      : "I expressly consent to immediate digital access before the withdrawal period ends and acknowledge that my statutory right of withdrawal expires upon activation (§ 356 Abs. 5 BGB)."}
                  </span>
                </label>

                {checkoutError && (
                  <p className="text-xs font-medium text-[#D96052]">{checkoutError}</p>
                )}

                <LoviPrimaryButton
                  type="submit"
                  fullWidth
                  size="lg"
                  disabled={checkoutBusy}
                  data-testid="checkout-submit-btn"
                >
                  {checkoutBusy ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>{locale === "de" ? "Wird gestartet…" : "Starting…"}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>
                        {freeTrialEnabled
                          ? locale === "de"
                            ? "3 Tage kostenlos starten"
                            : "Start 3-Day Free Trial"
                          : locale === "de"
                          ? "Mirrie Pro jetzt aktivieren"
                          : "Continue to Mirrie Pro"}
                      </span>
                    </>
                  )}
                </LoviPrimaryButton>

                <p className="text-center text-[11px] text-[#8D8D9B]">
                  <Link href="/cancel" className="underline hover:text-[#18181D] transition-colors">
                    {locale === "de"
                      ? "Jederzeit in 2 Klicks online kündbar"
                      : "Cancel anytime in 2 clicks"}
                  </Link>
                  {" · "}
                  {locale === "de" ? "Keine versteckten Gebühren" : "No hidden fees"}
                </p>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
