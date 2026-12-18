"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Sparkles, AlertTriangle, ShieldCheck, Lock } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Sculpted3DIconOrb, type OrbVariant } from "@/components/peach-glaze/Sculpted3DIconOrb";
import { useI18n } from "@/lib/i18n";
import { BRAND_NAME, PLANS, type PlanId } from "@/config/brand";
import { buildFourNightCycle, type BeautyDomain, type NightCyclePlan } from "@/lib/routine-and-ingredient-engine";

const DOMAIN_OPTIONS: { id: BeautyDomain; orb: OrbVariant; labelEn: string; labelDe: string; subEn: string; subDe: string }[] = [
  { id: "skincare", orb: "droplet", labelEn: "Skincare Cycling", labelDe: "Skincare-Cycling", subEn: "AM/PM actives, clash checks & SPF", subDe: "AM/PM Wirkstoffe, Konflikt-Check & SPF" },
  { id: "hair", orb: "hair-wave", labelEn: "Hair Wash-Day", labelDe: "Hair Wash-Day", subEn: "Scalp oils, bond masks & heat timers", subDe: "Kopfhaut-Öle, Bond-Masken & Timer" },
  { id: "nails", orb: "nail-dome", labelEn: "At-Home Nails", labelDe: "At-Home Nägel", subEn: "BIAB apex prep & 10s/60s LED cures", subDe: "BIAB Apex-Prep & 10s/60s LED-Cures" },
];

const GOAL_OPTIONS = [
  { id: "glass-skin", labelEn: "Glass-Skin Finish", labelDe: "Glass-Skin Finish", subEn: "Luminous texture without irritation", subDe: "Strahlende Textur ohne Reizung" },
  { id: "barrier-calm", labelEn: "Barrier Calm & Recovery", labelDe: "Barriere-Ruhe & Erholung", subEn: "End stinging, flaking & redness", subDe: "Schluss mit Brennen & Rötungen" },
  { id: "pore-clarity", labelEn: "Pore Clarity & Balance", labelDe: "Porenklärung & Balance", subEn: "Keep BHA & retinoids conflict-free", subDe: "BHA & Retinoide sauber trennen" },
  { id: "firm-glow", labelEn: "Even Tone & Bounce", labelDe: "Ebenmäßiger Teint & Spannkraft", subEn: "Peptides, Vitamin C & SPF harmony", subDe: "Peptide, Vitamin C & SPF im Einklang" },
];

const SENSITIVITY_OPTIONS = [
  { id: "resilient", labelEn: "Resilient", labelDe: "Robust", subEn: "Handles actives well when paced", subDe: "Verträgt Wirkstoffe bei gutem Rhythmus" },
  { id: "combination", labelEn: "Combination / Seasonal", labelDe: "Mischhaut / Saisonal", subEn: "Occasionally tight around nose or cheeks", subDe: "Gelegentlich trocken an Wangen oder Nase" },
  { id: "reactive", labelEn: "Reactive / Easily Stung", labelDe: "Reaktiv / Schnell gereizt", subEn: "Needs ceramide buffering & extra recovery", subDe: "Braucht Ceramid-Puffer & Erholungsnächte" },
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

export function QuizFunnel() {
  const { locale, toggleLocale } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [demoFixed, setDemoFixed] = useState(false);
  const [selectedDomains, setSelectedDomains] = useState<BeautyDomain[]>(["skincare", "hair"]);
  const [primaryGoal, setPrimaryGoal] = useState("glass-skin");
  const [sensitivityLevel, setSensitivityLevel] = useState("combination");
  const [ownedActives, setOwnedActives] = useState<string[]>(["retinol", "glycolic-acid", "niacinamide"]);
  const [shelfBottleCount, setShelfBottleCount] = useState(9);

  const [quizSessionId, setQuizSessionId] = useState<string | null>(null);
  const [recommendedSchedule, setRecommendedSchedule] = useState<NightCyclePlan[]>([]);

  // Step 8 paywall state
  const [planId, setPlanId] = useState<PlanId>("annual_3999");
  const [email, setEmail] = useState("");
  const [waiverAccepted, setWaiverAccepted] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Pre-load actives from /pair/[slug] CTA (?actives=retinol,glycolic-acid)
  useEffect(() => {
    const param = searchParams.get("actives");
    if (param) {
      const parsed = param.split(",").map((s) => s.trim()).filter(Boolean);
      if (parsed.length > 0) {
        setOwnedActives((prev) => Array.from(new Set([...parsed, ...prev])));
      }
    }
  }, [searchParams]);

  const estimatedWasteEur = Math.round(shelfBottleCount * 24);

  // Step 7 calibration auto-save & advance
  useEffect(() => {
    if (step !== 7) return;
    let cancelled = false;
    const schedule = buildFourNightCycle(ownedActives, locale);
    setRecommendedSchedule(schedule);

    const saveAndAdvance = async () => {
      try {
        const res = await fetch("/api/quiz/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            selectedDomains: selectedDomains.length > 0 ? selectedDomains : ["skincare"],
            primaryGoal,
            sensitivityLevel,
            ownedActives,
            shelfBottleCount,
            estimatedShelfWasteEur: estimatedWasteEur,
          }),
        });
        const data = (await res.json()) as { sessionId?: string; recommendedSchedule?: NightCyclePlan[] };
        if (!cancelled && data.sessionId) {
          setQuizSessionId(data.sessionId);
          if (data.recommendedSchedule) setRecommendedSchedule(data.recommendedSchedule);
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
      setCheckoutError(locale === "de" ? "Bitte gib eine gültige E-Mail-Adresse ein." : "Please enter a valid email address.");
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

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.3 + step * 0.08} />

      {/* Top Distraction-Free Progress Header */}
      <header className="sticky top-0 z-30 bg-[#23092F]/80 backdrop-blur-xl border-b border-[#FAD4C8]/12">
        <div className="mx-auto max-w-lg px-4 pt-3 pb-3">
          <div className="flex items-center justify-between mb-2.5">
            {step > 1 && step < 7 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1 text-xs text-[#CBB2CE] hover:text-[#FFF6F3] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{locale === "de" ? "Zurück" : "Back"}</span>
              </button>
            ) : (
              <Link href="/" className="flex items-center gap-2">
                <Image src="/mirrie-icon-glaze.webp" alt={BRAND_NAME} width={26} height={26} className="rounded-lg border border-[#FAD4C8]/40" />
                <span className="font-editorial text-lg text-[#FFF6F3]">{BRAND_NAME}</span>
              </Link>
            )}
            <span className="font-tabular text-xs text-[#FAD4C8]" data-testid="quiz-step-indicator">
              {step} / 8
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C0626]/90">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, #E89382 0%, #FAD4C8 100%)",
                boxShadow: "0 0 12px rgba(232, 147, 130, 0.7)",
              }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
            />
          </div>
        </div>
      </header>

      {/* Main Mobile-First Quiz Stage */}
      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-6 flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {/* STEP 1: 3-Second Interactive TikTok Clash -> 4-Night Fix Demo */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <div>
                <p className="font-tabular text-xs uppercase tracking-[0.16em] text-[#FAD4C8]">
                  {locale === "de" ? "3-Sekunden Live-Demo" : "3-Second Interactive Demo"}
                </p>
                <h1 className="font-editorial text-3xl sm:text-4xl mt-1 leading-tight">
                  {locale === "de"
                    ? "So entschärft Mirrie virale TikTok-Routinen."
                    : "Watch Mirrie rescue a viral TikTok routine."}
                </h1>
              </div>

              <FrostedIridescentCard padding="md" className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-tabular text-[#FAD4C8]">tiktok.com/@glassskin.pm</span>
                  <span className={`rounded-full px-2.5 py-0.5 font-tabular text-[11px] ${demoFixed ? "bg-[#B8EAD8]/15 text-[#B8EAD8] border border-[#B8EAD8]/40" : "bg-[#F4AE78]/15 text-[#F4AE78] border border-[#F4AE78]/40"}`}>
                    {demoFixed ? (locale === "de" ? "Gelöst · 4-Nächte" : "Fixed · 4-Night") : (locale === "de" ? "Konflikt erkannt" : "Clash Detected")}
                  </span>
                </div>

                {!demoFixed ? (
                  <div className="space-y-2.5">
                    <div className="rounded-2xl border border-[#F4AE78]/45 bg-[#F4AE78]/10 p-3.5 flex items-start gap-2.5">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#F4AE78] mt-0.5" />
                      <p className="text-xs text-[#FFF6F3] leading-relaxed">
                        {locale === "de"
                          ? "7% Glykolsäure + 0.5% Retinol am selben Abend belasten deine Hautbarriere."
                          : "7% Glycolic Acid + 0.5% Retinol stacked in one PM session risks stinging and barrier stress."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDemoFixed(true)}
                      data-testid="step1-demo-fix-btn"
                      className="w-full rounded-2xl border border-[#FAD4C8]/40 bg-[#E89382]/20 py-2.5 text-xs font-semibold text-[#FAD4C8] hover:bg-[#E89382]/30 transition-colors cursor-pointer"
                    >
                      ✨ {locale === "de" ? "1-Tap 4-Nächte-Glaze-Fix testen" : "Tap to Run 4-Night Glaze Fix"}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      { n: "Night 1", t: "7% Glycolic Exfoliation" },
                      { n: "Night 2", t: "0.5% Retinol + Buffer" },
                      { n: "Night 3", t: "Ceramide Glaze Calm" },
                      { n: "Night 4", t: "Peptide Barrier Seal" },
                    ].map((item) => (
                      <div key={item.n} className="rounded-xl border border-[#B8EAD8]/30 bg-[#1C0626]/75 p-2.5">
                        <p className="font-tabular text-[11px] text-[#B8EAD8]">{item.n}</p>
                        <p className="text-[#FFF6F3] font-medium mt-0.5">{item.t}</p>
                      </div>
                    ))}
                  </div>
                )}
              </FrostedIridescentCard>

              <SculptedPeachGlazeButton fullWidth size="lg" onClick={() => setStep(2)} data-testid="quiz-next-1">
                {locale === "de" ? "Meinen Plan erstellen" : "Build My Personal Plan"}
                <ArrowRight className="h-4 w-4" />
              </SculptedPeachGlazeButton>
            </motion.div>
          )}

          {/* STEP 2: Beauty Domains */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl leading-tight">
                  {locale === "de" ? "Welche Routinen möchtest du organisieren?" : "Which beauty routines do you want organized?"}
                </h1>
                <p className="mt-1.5 text-sm text-[#CBB2CE]">
                  {locale === "de" ? "Mehrfachauswahl möglich." : "Select all domains you save videos for."}
                </p>
              </div>

              <div className="space-y-3">
                {DOMAIN_OPTIONS.map((opt) => {
                  const selected = selectedDomains.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleDomain(opt.id)}
                      data-testid={`domain-${opt.id}`}
                      className={`w-full text-left rounded-[22px] p-4 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        selected
                          ? "border-[#FAD4C8]/75 bg-[#E89382]/18 shadow-[0_10px_28px_rgba(232,147,130,0.2)]"
                          : "border-[#FAD4C8]/18 bg-[#1C0626]/65 hover:border-[#FAD4C8]/40"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <Sculpted3DIconOrb variant={opt.orb} size={44} />
                        <div>
                          <p className="text-sm font-semibold text-[#FFF6F3]">
                            {locale === "de" ? opt.labelDe : opt.labelEn}
                          </p>
                          <p className="text-xs text-[#CBB2CE]">
                            {locale === "de" ? opt.subDe : opt.subEn}
                          </p>
                        </div>
                      </div>
                      <span className={`h-6 w-6 rounded-full flex items-center justify-center border ${selected ? "bg-[#E89382] border-[#FAD4C8] text-[#1C0626]" : "border-[#FAD4C8]/30"}`}>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <SculptedPeachGlazeButton fullWidth size="lg" onClick={() => setStep(3)} data-testid="quiz-next-2">
                {locale === "de" ? "Weiter" : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </SculptedPeachGlazeButton>
            </motion.div>
          )}

          {/* STEP 3: Primary Finish & Barrier Goal */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <h1 className="font-editorial text-3xl sm:text-4xl leading-tight">
                {locale === "de" ? "Was ist dein Hauptziel?" : "What is your primary finish & barrier goal?"}
              </h1>

              <div className="space-y-2.5">
                {GOAL_OPTIONS.map((g) => {
                  const selected = primaryGoal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setPrimaryGoal(g.id)}
                      className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                        selected
                          ? "border-[#FAD4C8]/75 bg-[#E89382]/18"
                          : "border-[#FAD4C8]/18 bg-[#1C0626]/65 hover:border-[#FAD4C8]/40"
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#FFF6F3]">{locale === "de" ? g.labelDe : g.labelEn}</p>
                      <p className="text-xs text-[#CBB2CE] mt-0.5">{locale === "de" ? g.subDe : g.subEn}</p>
                    </button>
                  );
                })}
              </div>

              <SculptedPeachGlazeButton fullWidth size="lg" onClick={() => setStep(4)} data-testid="quiz-next-3">
                {locale === "de" ? "Weiter" : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </SculptedPeachGlazeButton>
            </motion.div>
          )}

          {/* STEP 4: Sensitivity Threshold */}
          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <h1 className="font-editorial text-3xl sm:text-4xl leading-tight">
                {locale === "de" ? "Wie empfindlich reagiert deine Hautbarriere?" : "How does your skin barrier react to actives?"}
              </h1>

              <div className="space-y-2.5">
                {SENSITIVITY_OPTIONS.map((opt) => {
                  const selected = sensitivityLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSensitivityLevel(opt.id)}
                      className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                        selected
                          ? "border-[#FAD4C8]/75 bg-[#E89382]/18"
                          : "border-[#FAD4C8]/18 bg-[#1C0626]/65 hover:border-[#FAD4C8]/40"
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#FFF6F3]">{locale === "de" ? opt.labelDe : opt.labelEn}</p>
                      <p className="text-xs text-[#CBB2CE] mt-0.5">{locale === "de" ? opt.subDe : opt.subEn}</p>
                    </button>
                  );
                })}
              </div>

              <SculptedPeachGlazeButton fullWidth size="lg" onClick={() => setStep(5)} data-testid="quiz-next-4">
                {locale === "de" ? "Weiter" : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </SculptedPeachGlazeButton>
            </motion.div>
          )}

          {/* STEP 5: Owned Actives */}
          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl leading-tight">
                  {locale === "de" ? "Welche Wirkstoffe stehen bereits in deinem Bad?" : "Which actives are already sitting in your bathroom?"}
                </h1>
                <p className="mt-1.5 text-sm text-[#CBB2CE]">
                  {locale === "de" ? "Mirrie plant deine vorhandenen Flakons zuerst ein." : "Mirrie puts your existing bottles back to work safely."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {ACTIVE_CHOICES.map((act) => {
                  const selected = ownedActives.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => toggleActive(act.id)}
                      className={`rounded-full px-4 py-2.5 text-xs font-medium border transition-all cursor-pointer ${
                        selected
                          ? "border-[#FAD4C8]/80 bg-[#E89382]/25 text-[#FFF6F3]"
                          : "border-[#FAD4C8]/20 bg-[#1C0626]/65 text-[#CBB2CE] hover:border-[#FAD4C8]/45"
                      }`}
                    >
                      {selected ? "✓ " : ""}{act.label}
                    </button>
                  );
                })}
              </div>

              <SculptedPeachGlazeButton fullWidth size="lg" onClick={() => setStep(6)} data-testid="quiz-next-5">
                {locale === "de" ? "Weiter" : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </SculptedPeachGlazeButton>
            </motion.div>
          )}

          {/* STEP 6: Interactive Vanity-Shelf Waste Slider */}
          {step === 6 && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl leading-tight">
                  {locale === "de" ? "Wie viele halbvolle Produkte stehen in deinem Schrank?" : "How many half-used bottles are sitting on your vanity?"}
                </h1>
                <p className="mt-1.5 text-sm text-[#CBB2CE]">
                  {locale === "de" ? "Schiebe den Peach-Glaze-Regler für deine jährliche Ersparnis." : "Slide the Peach Glaze bar to estimate your rescuable shelf value."}
                </p>
              </div>

              <FrostedIridescentCard padding="lg" className="space-y-6 text-center">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#CBB2CE]">
                    {locale === "de" ? "Geschätzter Regal-Wert" : "Estimated Unused Shelf Value"}
                  </p>
                  <p className="font-tabular text-5xl font-semibold text-[#FAD4C8] mt-1">
                    €{estimatedWasteEur}
                  </p>
                  <p className="font-tabular text-xs text-[#E89382] mt-1">
                    {shelfBottleCount} {locale === "de" ? "Flakons · PAO-Überwachung aktiv" : "bottles · PAO expiry tracking ready"}
                  </p>
                </div>

                <input
                  type="range"
                  min={2}
                  max={25}
                  value={shelfBottleCount}
                  onChange={(e) => setShelfBottleCount(Number(e.target.value))}
                  className="glaze-slider"
                  aria-label="Vanity shelf bottle count"
                />

                <div className="flex justify-between font-tabular text-[11px] text-[#CBB2CE]">
                  <span>2 bottles (€48)</span>
                  <span>25 bottles (€600)</span>
                </div>
              </FrostedIridescentCard>

              <SculptedPeachGlazeButton fullWidth size="lg" onClick={() => setStep(7)} data-testid="quiz-next-6">
                {locale === "de" ? "Meinen Blueprint kalibrieren" : "Calibrate My Blueprint"}
                <Sparkles className="h-4 w-4" />
              </SculptedPeachGlazeButton>
            </motion.div>
          )}

          {/* STEP 7: Pulsing Subsurface Calibration Orb */}
          {step === 7 && (
            <motion.div
              key="step-7"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center space-y-6"
            >
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                className="mx-auto h-36 w-36 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 30% 25%, #FFF6F3 0%, #FAD4C8 24%, #E89382 62%, rgba(58,16,69,0.85) 100%)",
                  boxShadow:
                    "0 0 60px rgba(232, 147, 130, 0.45), inset 0 2px 6px rgba(255, 246, 243, 0.85)",
                }}
              />
              <div>
                <h1 className="font-editorial text-3xl text-[#FFF6F3]">
                  {locale === "de" ? "Kalibriere deinen 4-Nächte-Zyklus…" : "Calibrating your 4-night glaze cycle…"}
                </h1>
                <p className="mt-2 text-sm text-[#CBB2CE]">
                  {locale === "de"
                    ? "Prüfe 60+ Wirkstoff-Synergien, AM SPF Guardrails & Shelf-Matches."
                    : "Cross-checking 60+ active synergies, AM SPF guardrails & vanity shelf matches."}
                </p>
              </div>
            </motion.div>
          )}

          {/* STEP 8: Personalized Blueprint & Luxury Peach Glaze Paywall */}
          {step === 8 && (
            <motion.div
              key="step-8"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-5 pb-6"
              data-testid="quiz-step-8-paywall"
            >
              <div className="space-y-1">
                <span className="font-tabular text-xs uppercase tracking-[0.16em] text-[#B8EAD8]">
                  ✓ {locale === "de" ? "Dein Blueprint ist bereit" : "Your Blueprint Is Ready"}
                </span>
                <h1 className="font-editorial text-3xl sm:text-4xl leading-tight">
                  {locale === "de"
                    ? "Schalte Mirrie Pro frei & rette deine Produkte."
                    : "Unlock Mirrie Pro & put your vanity shelf back to work."}
                </h1>
              </div>

              {/* Rescued Shelf Euro Card + 4-Night Preview */}
              <FrostedIridescentCard padding="md" className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-[#FAD4C8]/15 pb-3">
                  <div>
                    <p className="text-xs text-[#CBB2CE]">
                      {locale === "de" ? "Geschätzter geretteter Wert" : "Rescuable Vanity Value"}
                    </p>
                    <p className="font-tabular text-2xl font-semibold text-[#FAD4C8]">€{estimatedWasteEur}/yr</p>
                  </div>
                  <span className="rounded-full border border-[#B8EAD8]/40 bg-[#B8EAD8]/12 px-3 py-1 font-tabular text-xs text-[#B8EAD8]">
                    4-Night Cycle
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {(recommendedSchedule.length > 0 ? recommendedSchedule : buildFourNightCycle(ownedActives, locale)).map((n) => (
                    <div key={n.night} className="rounded-xl border border-[#FAD4C8]/18 bg-[#1C0626]/70 p-2.5">
                      <p className="font-tabular text-[11px] text-[#FAD4C8]">{n.label}</p>
                      <p className="text-[#FFF6F3] mt-0.5 truncate">{n.focus}</p>
                    </div>
                  ))}
                </div>
              </FrostedIridescentCard>

              {/* Transparent 3-Node Trial Timeline */}
              <FrostedIridescentCard padding="sm" className="space-y-2.5">
                <p className="text-xs font-semibold text-[#FAD4C8]">
                  {locale === "de" ? "Transparente 3-Tage-Testphase" : "Transparent 3-Day Trial Timeline"}
                </p>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-xl bg-[#1C0626]/70 border border-[#FAD4C8]/20 p-2.5">
                    <p className="font-tabular font-semibold text-[#FFF6F3]">{locale === "de" ? "Heute" : "Today"}</p>
                    <p className="text-[#B8EAD8] mt-0.5">{locale === "de" ? "€0 · Voller Pro-Zugang" : "€0 · Full Pro Access"}</p>
                  </div>
                  <div className="rounded-xl bg-[#1C0626]/70 border border-[#FAD4C8]/20 p-2.5">
                    <p className="font-tabular font-semibold text-[#FFF6F3]">{locale === "de" ? "Tag 2" : "Day 2"}</p>
                    <p className="text-[#CBB2CE] mt-0.5">{locale === "de" ? "E-Mail Erinnerung" : "Email Reminder"}</p>
                  </div>
                  <div className="rounded-xl bg-[#1C0626]/70 border border-[#FAD4C8]/20 p-2.5">
                    <p className="font-tabular font-semibold text-[#FFF6F3]">{locale === "de" ? "Tag 3" : "Day 3"}</p>
                    <p className="text-[#CBB2CE] mt-0.5">{locale === "de" ? "Verlängert sich · 2-Klick kündbar" : "Auto-renews · 2-click cancel"}</p>
                  </div>
                </div>
              </FrostedIridescentCard>

              {/* Plan Cards */}
              <div className="space-y-2.5">
                {(["annual_3999", "weekly_trial_599"] as PlanId[]).map((id) => {
                  const plan = PLANS[id];
                  const selected = planId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPlanId(id)}
                      data-testid={`plan-${id}`}
                      className={`w-full text-left rounded-2xl p-4 border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        selected
                          ? "border-[#FAD4C8]/85 bg-[#E89382]/20 shadow-[0_10px_28px_rgba(232,147,130,0.22)]"
                          : "border-[#FAD4C8]/18 bg-[#1C0626]/65 hover:border-[#FAD4C8]/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#FFF6F3]">
                            {locale === "de" ? plan.nameDe : plan.nameEn}
                          </span>
                          {id === "annual_3999" && (
                            <span className="rounded-full bg-[#FAD4C8] px-2 py-0.5 font-tabular text-[10px] font-bold text-[#1C0626]">
                              {locale === "de" ? "Bester Wert" : "Best Value"}
                            </span>
                          )}
                        </div>
                        <p className="font-tabular text-xs text-[#CBB2CE] mt-0.5">
                          {id === "annual_3999"
                            ? `€${plan.priceEur.toFixed(2)}/${locale === "de" ? "Jahr" : "yr"} · ~€${plan.weeklyEquivalentEur.toFixed(2)}/${locale === "de" ? "Wo." : "wk"}`
                            : `3-Day Free Trial, then €${plan.priceEur.toFixed(2)}/${locale === "de" ? "Wo." : "wk"}`}
                        </p>
                      </div>
                      <span className={`h-5 w-5 rounded-full flex items-center justify-center border ${selected ? "bg-[#E89382] border-[#FAD4C8] text-[#1C0626]" : "border-[#FAD4C8]/30"}`}>
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Email + § 356 Abs. 5 BGB Consent + Checkout CTA */}
              <form onSubmit={handleCheckoutSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-[#CBB2CE] mb-1.5">
                    {locale === "de" ? "E-Mail für deinen iOS-Aktivierungscode" : "Email for your iOS activation code"}
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    data-testid="checkout-email-input"
                    className="glaze-input w-full px-4 py-3 text-sm"
                  />
                </div>

                <label className="flex items-start gap-2.5 rounded-2xl border border-[#FAD4C8]/20 bg-[#1C0626]/70 p-3.5 text-[11px] leading-relaxed text-[#CBB2CE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={waiverAccepted}
                    onChange={(e) => setWaiverAccepted(e.target.checked)}
                    data-testid="bgb-waiver-checkbox"
                    className="mt-0.5 h-4 w-4 accent-[#E89382] rounded shrink-0"
                  />
                  <span>
                    {locale === "de"
                      ? "Ich stimme ausdrücklich zu, dass die Ausführung des digitalen Vertrags vor Ablauf der 14-tägigen Widerrufsfrist beginnt, und nehme zur Kenntnis, dass mein Widerrufsrecht gemäß § 356 Abs. 5 BGB mit Beginn der Ausführung erlischt."
                      : "I expressly consent to immediate execution of this digital subscription before the 14-day statutory withdrawal period ends and acknowledge that my right of withdrawal expires upon immediate access (§ 356 Abs. 5 BGB)."}
                  </span>
                </label>

                {checkoutError && (
                  <p className="text-xs text-[#F4AE78]">{checkoutError}</p>
                )}

                <SculptedPeachGlazeButton
                  type="submit"
                  fullWidth
                  size="lg"
                  disabled={checkoutBusy}
                  data-testid="checkout-submit-btn"
                >
                  <Lock className="h-4 w-4" />
                  {checkoutBusy
                    ? locale === "de"
                      ? "Starte sicheren Checkout…"
                      : "Starting Secure Checkout…"
                    : locale === "de"
                    ? "3 Tage kostenlos starten (€0 heute)"
                    : "Start 3-Day Free Trial (€0 Today)"}
                </SculptedPeachGlazeButton>

                <div className="flex items-center justify-center gap-3 text-[11px] text-[#CBB2CE]/80">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#B8EAD8]" />
                  <span>
                    {locale === "de"
                      ? "Jederzeit in 2 Klicks unter /cancel kündbar · Stripe & RevenueCat"
                      : "Cancel anytime in 2 clicks at /cancel · Stripe & RevenueCat"}
                  </span>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quiz Footer with EN|DE Toggle */}
        <footer className="mt-8 pt-4 border-t border-[#FAD4C8]/12 flex items-center justify-between text-[11px] text-[#CBB2CE]/75">
          <button
            type="button"
            onClick={toggleLocale}
            className="font-tabular rounded-full border border-[#FAD4C8]/25 bg-[#1C0626]/65 px-3 py-1 text-[#FAD4C8] cursor-pointer"
          >
            {locale === "en" ? "EN | DE" : "DE | EN"}
          </button>
          <div className="flex gap-3">
            <Link href="/cancel" className="hover:text-[#FAD4C8]">§ 312k Cancel</Link>
            <Link href="/impressum" className="hover:text-[#FAD4C8]">Impressum</Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
