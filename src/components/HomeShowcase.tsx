"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Check,
  AlertTriangle,
  ShieldCheck,
  Clock,
  ExternalLink,
  RefreshCw,
  Sun,
  Moon,
  Droplets,
  Play,
} from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { MirriePearlOrb } from "@/components/lovi/MirriePearlOrb";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/lib/i18n";
import { HAS_LIVE_APP_STORE, LIVE_APP_STORE_URL } from "@/config/brand";
import {
  SKINCARE_ACTIVES,
  evaluateActivePair,
  extractAndAnalyzeRoutine,
  type BeautyDomain,
  type ExtractedRoutineResult,
} from "@/lib/routine-and-ingredient-engine";

type PreviewMode = "am" | "pm" | "hair" | "nails";

const WEEK_DAYS = [
  { labelEn: "M", labelDe: "M", num: "14", done: true },
  { labelEn: "T", labelDe: "D", num: "15", done: true },
  { labelEn: "W", labelDe: "M", num: "16", done: true },
  { labelEn: "T", labelDe: "D", num: "17", done: true },
  { labelEn: "F", labelDe: "F", num: "18", active: true },
  { labelEn: "S", labelDe: "S", num: "19", done: false },
  { labelEn: "S", labelDe: "S", num: "20", done: false },
];

const PREVIEW_MODES: Record<
  PreviewMode,
  {
    warmth: number;
    labelEn: string;
    labelDe: string;
    greetingEn: string;
    greetingDe: string;
    timerEn: string;
    timerDe: string;
    titleEn: string;
    titleDe: string;
    steps: { name: string; conc: string; dose: string; done?: boolean }[];
  }
> = {
  am: {
    warmth: 0.92,
    labelEn: "AM Skincare",
    labelDe: "AM Pflege",
    greetingEn: "Good Morning, Sunshine",
    greetingDe: "Guten Morgen, Sonnenschein",
    timerEn: "Vitamin C Dry-Down · 01:00",
    timerDe: "Vitamin C Einziehzeit · 01:00",
    titleEn: "Morning Barrier Care",
    titleDe: "Morgen-Barrierepflege",
    steps: [
      { name: "15% L-Ascorbic + Ferulic", conc: "pH 3.2", dose: "3 drops", done: true },
      { name: "5% Niacinamide Essence", conc: "B3", dose: "2 drops", done: true },
      { name: "Broad-Spectrum UV Fluid", conc: "SPF 50+", dose: "2 fingers" },
    ],
  },
  pm: {
    warmth: 0.35,
    labelEn: "PM Cycle",
    labelDe: "PM Zyklus",
    greetingEn: "Calm Evening, Clara",
    greetingDe: "Ruhiger Abend, Clara",
    timerEn: "Retinal Dry-Down · 01:30",
    timerDe: "Retinal Einziehzeit · 01:30",
    titleEn: "Night 2 · Retinoid Evening",
    titleDe: "Nacht 2 · Retinoid-Abend",
    steps: [
      { name: "Gentle Gel Cleanser", conc: "pH 5.4", dose: "60s rinse", done: true },
      { name: "0.05% Retinal Serum", conc: "0.05%", dose: "Pea-size" },
      { name: "Ceramide + Squalane Cream", conc: "3:1:1", dose: "Soft layer" },
    ],
  },
  hair: {
    warmth: 0.65,
    labelEn: "Hair Wash",
    labelDe: "Waschtag",
    greetingEn: "Wash-Day Ritual",
    greetingDe: "Waschtag-Ritual",
    timerEn: "Bond Mask · 04:00",
    timerDe: "Bond-Maske · 04:00",
    titleEn: "Wash Day 1 · Mirror Gloss",
    titleDe: "Waschtag 1 · Glanz-Pflege",
    steps: [
      { name: "Rosemary Pre-Wash Oil", conc: "10m", dose: "2 droppers", done: true },
      { name: "Peptide Bond Builder", conc: "4m wait", dose: "2 pumps" },
      { name: "230°C Thermal Mist", conc: "Heat", dose: "4 mists" },
    ],
  },
  nails: {
    warmth: 0.78,
    labelEn: "Nails",
    labelDe: "Nägel",
    greetingEn: "At-Home Nail Studio",
    greetingDe: "Nagel-Studio daheim",
    timerEn: "BIAB LED Cure · 00:60",
    timerDe: "BIAB LED-Aushärtung · 00:60",
    titleEn: "Clean BIAB Gel Set",
    titleDe: "BIAB Gel-Maniküre",
    steps: [
      { name: "Dehydrator + Primer", conc: "30s air", dose: "Thin coat", done: true },
      { name: "BIAB Slip + Apex Bead", conc: "10s+60s", dose: "48W LED" },
      { name: "No-Wipe Rose Top Coat", conc: "60s LED", dose: "Cap edge" },
    ],
  },
};

const VIRAL_PRESETS: {
  id: string;
  labelEn: string;
  labelDe: string;
  domain: BeautyDomain;
  url: string;
  caption: string;
}[] = [
  {
    id: "glass-skin",
    labelEn: "Glass Skin PM (Clash)",
    labelDe: "Glass Skin PM (Konflikt)",
    domain: "skincare",
    url: "https://www.tiktok.com/@glassskin.lab/video/7440123456789",
    caption: "7% Glycolic Acid toner, 0.5% Retinol serum, 10% Niacinamide, Hyaluronic Acid, Ceramides",
  },
  {
    id: "retinal-glycolic",
    labelEn: "Retinal + Glycolic",
    labelDe: "Retinal + Glykolsäure",
    domain: "skincare",
    url: "https://www.instagram.com/reel/C8MirrieRetinal/",
    caption: "0.05% Retinaldehyde, 5% Glycolic Acid, Panthenol, Squalane, SPF 50",
  },
  {
    id: "glossy-hair",
    labelEn: "Glossy Hair Wash Day",
    labelDe: "Hair Waschtag",
    domain: "hair",
    url: "https://www.tiktok.com/@glossyhair/video/7440999888777",
    caption: "Rosemary pre-wash scalp oil, clarifying shampoo, peptide bond builder 4m, keratin protein mask, moisture mask, heat protectant",
  },
  {
    id: "biab-nails",
    labelEn: "At-Home BIAB Gel Prep",
    labelDe: "BIAB Gel-Maniküre daheim",
    domain: "nails",
    url: "https://youtube.com/shorts/biabPeachGlaze",
    caption: "Dry cuticle prep, nail dehydrator, acid-free primer, rubber base coat, BIAB apex bead 10s flash + 60s full LED cure, no-wipe top coat, cuticle oil",
  },
];

const INITIAL_DEMO = extractAndAnalyzeRoutine({
  url: VIRAL_PRESETS[0].url,
  rawCaptionOrInci: VIRAL_PRESETS[0].caption,
  preferredDomain: "skincare",
  locale: "en",
});

export function HomeShowcase() {
  const { locale } = useI18n();
  const [previewMode, setPreviewMode] = useState<PreviewMode>("am");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    "am-0": true,
    "am-1": true,
    "pm-0": true,
    "hair-0": true,
    "nails-0": true,
  });

  const [urlOrInci, setUrlOrInci] = useState(VIRAL_PRESETS[0].caption);
  const [activePresetId, setActivePresetId] = useState(VIRAL_PRESETS[0].id);
  const [routine, setRoutine] = useState<ExtractedRoutineResult>(INITIAL_DEMO);
  const [extracting, setExtracting] = useState(false);
  const [autoFixed, setAutoFixed] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  const [activeA, setActiveA] = useState("retinol");
  const [activeB, setActiveB] = useState("glycolic-acid");

  const activePreview = PREVIEW_MODES[previewMode];
  const pairVerdict = evaluateActivePair(activeA, activeB);
  const pairSlug = pairVerdict.slug;

  function togglePreviewStep(key: string) {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function runExtraction(payload: { url?: string; rawCaptionOrInci?: string; preferredDomain?: BeautyDomain }) {
    setExtracting(true);
    setExtractError(null);
    setAutoFixed(false);
    try {
      const res = await fetch("/api/v1/extract-routine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          locale,
        }),
      });
      const data = (await res.json()) as { routine?: ExtractedRoutineResult; error?: string };
      if (!res.ok || !data.routine) {
        setExtractError(data.error ?? "Extraction failed");
      } else {
        setRoutine(data.routine);
      }
    } catch {
      setExtractError(locale === "de" ? "Netzwerkfehler bei der Analyse." : "Network error during extraction.");
    } finally {
      setExtracting(false);
    }
  }

  // Keep the sandbox routine in the active language when the locale is restored or toggled.
  const routineLocaleRef = useRef<"en" | "de">("en");
  useEffect(() => {
    if (routineLocaleRef.current === locale) return;
    routineLocaleRef.current = locale;
    const trimmed = urlOrInci.trim();
    if (!trimmed) return;
    const isUrl = /^https?:\/\//i.test(trimmed);
    const preset = VIRAL_PRESETS.find((p) => p.id === activePresetId);
    void runExtraction(
      preset
        ? { url: preset.url, rawCaptionOrInci: preset.caption, preferredDomain: preset.domain }
        : isUrl
        ? { url: trimmed }
        : { rawCaptionOrInci: trimmed }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  function handlePresetClick(preset: (typeof VIRAL_PRESETS)[number]) {
    setActivePresetId(preset.id);
    setUrlOrInci(preset.caption);
    void runExtraction({
      url: preset.url,
      rawCaptionOrInci: preset.caption,
      preferredDomain: preset.domain,
    });
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = urlOrInci.trim();
    if (!trimmed) return;
    const isUrl = /^https?:\/\//i.test(trimmed);
    setActivePresetId("custom");
    void runExtraction(isUrl ? { url: trimmed } : { rawCaptionOrInci: trimmed });
  }

  return (
    <div className="relative min-h-screen">
      <MorningAuraCanvas warmth={activePreview.warmth} />
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* HERO SECTION */}
        <section className="pt-10 pb-16 sm:pt-16 sm:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Editorial Copy Left */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#18181D]/[0.06] bg-white/85 px-3.5 py-1.5 shadow-[0_2px_10px_rgba(23,23,27,0.03)]">
                <MirriePearlOrb size="sm" className="!h-5 !w-5" />
                <span className="text-xs font-medium text-[#6E6E7C]">
                  {locale === "de"
                    ? "Für iPhone · Hautpflege, Haar-Waschtage & Nägel"
                    : "For iPhone · Skincare, Hair Wash-Days & Nails"}
                </span>
              </div>

              <h1 className="font-editorial text-[2.5rem] sm:text-[3.4rem] lg:text-[3.85rem] leading-[1.06] tracking-[-0.025em] text-[#18181D]">
                {locale === "de" ? (
                  <>
                    Aus gespeicherten Beauty-Videos wird deine{" "}
                    <span className="italic text-[#5965E8]">ruhige Routine.</span>
                  </>
                ) : (
                  <>
                    Turn saved beauty videos into{" "}
                    <span className="italic text-[#5965E8]">calm, clash-free</span> routines.
                  </>
                )}
              </h1>

              <p className="max-w-lg text-base sm:text-lg leading-relaxed text-[#6E6E7C]">
                {locale === "de"
                  ? "Teile ein TikTok, Reel oder YouTube Short mit Mirrie. In Sekunden prüft die App 64 Wirkstoff-Regeln, trennt reizende Kombinationen in einen 4-Nächte-Plan und startet sanfte Einzieh-Timer."
                  : "Share any skincare, hair, or nail video from TikTok, Reels, or Shorts. Mirrie checks 64 ingredient rules, paces clashing actives into a gentle 4-night cycle, and guides every wait time."}
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-2">
                <LoviPrimaryButton
                  href="/start"
                  size="lg"
                  data-testid="hero-start-quiz-cta"
                  className="w-full sm:w-auto"
                >
                  <span>
                    {locale === "de" ? "45-Sek. Routine-Quiz starten" : "Take 45-Sec Routine Quiz"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </LoviPrimaryButton>

                {HAS_LIVE_APP_STORE ? (
                  <a
                    href={LIVE_APP_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lovi-secondary-btn inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-4 text-sm sm:text-base"
                  >
                    <span>{locale === "de" ? "App Store öffnen" : "Download on iOS"}</span>
                    <ExternalLink className="h-4 w-4 text-[#6E6E7C]" />
                  </a>
                ) : (
                  <a
                    href="#live-import"
                    data-testid="hero-check-routine-cta"
                    className="lovi-secondary-btn inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-4 text-sm sm:text-base"
                  >
                    <span>{locale === "de" ? "Routine kostenlos prüfen" : "Check Your Routine Free"}</span>
                    <ArrowRight className="h-4 w-4 text-[#6E6E7C]" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-[#18181D]/[0.07] text-xs sm:text-sm text-[#6E6E7C]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#3FA66C]" />
                  {locale === "de" ? "64 Wirkstoff-Regeln" : "64 active rules"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#3FA66C]" />
                  {locale === "de" ? "Dynamic Island Timer" : "Dynamic Island timers"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#3FA66C]" />
                  {locale === "de" ? "Jederzeit online kündbar" : "2-click online cancellation"}
                </span>
              </div>
            </div>

            {/* Interactive Lovi-Level Airy iPhone 16 Pro Preview Right */}
            <div className="lg:col-span-6 flex flex-col items-center">
              {/* Mode Switcher Pills */}
              <div
                className="mb-4 flex flex-wrap justify-center gap-1.5 rounded-full border border-[#18181D]/[0.06] bg-white/90 p-1.5 shadow-[0_4px_16px_rgba(23,23,27,0.04)]"
                role="tablist"
                aria-label="Routine preview mode"
              >
                {(Object.keys(PREVIEW_MODES) as PreviewMode[]).map((key) => {
                  const m = PREVIEW_MODES[key];
                  const active = previewMode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPreviewMode(key)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? "bg-[#18181D] text-white shadow-[0_4px_12px_rgba(24,24,29,0.18)]"
                          : "text-[#6E6E7C] hover:text-[#18181D]"
                      }`}
                    >
                      {locale === "de" ? m.labelDe : m.labelEn}
                    </button>
                  );
                })}
              </div>

              {/* Clean Airy iPhone 16 Pro Frame */}
              <div className="relative w-full max-w-[356px] rounded-[46px] border-[6px] border-[#FFFFFF] bg-[#F7F7FA] p-3.5 shadow-[0_24px_60px_rgba(23,23,27,0.10),0_2px_10px_rgba(23,23,27,0.05)] ring-1 ring-[#18181D]/[0.07]">
                {/* Dynamic Island */}
                <div className="mx-auto mb-3 flex w-fit items-center gap-2 rounded-full bg-[#18181D] px-3.5 py-1.5 text-[11px] font-medium text-white shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-[#EE8CAE]" />
                  <span className="font-tabular">
                    {locale === "de" ? activePreview.timerDe : activePreview.timerEn}
                  </span>
                </div>

                {/* Live Filmed Skincare Ritual Loop Header */}
                <div className="relative mb-3.5 h-[132px] w-full overflow-hidden rounded-[22px] bg-[#F3F3F7]">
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
                        "linear-gradient(180deg, rgba(24,24,29,0.06) 0%, rgba(24,24,29,0.38) 100%)",
                    }}
                  />
                  <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[11px] font-medium text-white/85">
                        {locale === "de" ? activePreview.greetingDe : activePreview.greetingEn}
                      </p>
                      <p className="font-editorial text-lg leading-tight text-white">
                        {locale === "de" ? activePreview.titleDe : activePreview.titleEn}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-medium backdrop-blur-md">
                      <Play className="h-2.5 w-2.5 fill-current" />
                      {locale === "de" ? "Ritual" : "Ritual"}
                    </span>
                  </div>
                </div>

                {/* 7-Day Circular Pill Strip (Lovi Rhythm) */}
                <div className="mb-3.5 flex items-center justify-between rounded-[20px] bg-white px-2.5 py-2 shadow-[0_2px_10px_rgba(23,23,27,0.03)] border border-[#18181D]/[0.04]">
                  {WEEK_DAYS.map((day, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1">
                      <span className="text-[10px] font-medium text-[#9096B5]">
                        {locale === "de" ? day.labelDe : day.labelEn}
                      </span>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full font-tabular text-[11px] font-semibold ${
                          day.active
                            ? "bg-[#5965E8] text-white shadow-[0_4px_10px_rgba(89,101,232,0.32)]"
                            : day.done
                            ? "bg-[#EBE9FB] text-[#5965E8]"
                            : "text-[#6E6E7C]"
                        }`}
                      >
                        {day.num}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Interactive Checklist Rows */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewMode}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="rounded-[22px] bg-white p-3 border border-[#18181D]/[0.04] shadow-[0_4px_14px_rgba(23,23,27,0.03)] divide-y divide-[#18181D]/[0.06]"
                  >
                    {activePreview.steps.map((step, idx) => {
                      const stepKey = `${previewMode}-${idx}`;
                      const isDone = Boolean(checkedSteps[stepKey]);
                      return (
                        <button
                          key={step.name}
                          type="button"
                          onClick={() => togglePreviewStep(stepKey)}
                          className="flex w-full items-center justify-between gap-2.5 py-2.5 first:pt-1 last:pb-1 text-left cursor-pointer group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                                isDone
                                  ? "bg-[#5965E8] text-white"
                                  : "border border-[#18181D]/20 bg-[#F7F7FA] group-hover:border-[#5965E8]"
                              }`}
                            >
                              {isDone && <Check className="h-3 w-3 stroke-[2.5]" />}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-xs font-medium transition-colors ${
                                  isDone ? "text-[#6E6E7C] line-through" : "text-[#18181D]"
                                }`}
                              >
                                {step.name}
                              </p>
                              <p className="font-tabular text-[10px] text-[#8D8D9B]">{step.dose}</p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#F3F3F7] px-2 py-0.5 font-tabular text-[10px] font-medium text-[#6E6E7C]">
                            {step.conc}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: LIVE TIKTOK / REELS / INCI ROUTINE SANDBOX */}
        <section id="live-import" className="py-12 sm:py-16 scroll-mt-24">
          <div className="mb-8 max-w-2xl space-y-2.5">
            <h2 className="font-editorial text-3xl sm:text-[2.6rem] leading-[1.1] text-[#18181D]">
              {locale === "de"
                ? "Paste ein Video oder eine INCI-Liste."
                : "Paste any beauty video or INCI list."}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#6E6E7C]">
              {locale === "de"
                ? "Wähle ein virales Beispiel oder füge deine eigenen Produkte ein. Mirrie prüft Konflikte und ordnet die Schritte nach Textur und pH-Wert."
                : "Try a saved routine preset or paste your own shelf below. Mirrie checks 64 active rules and orders every step by texture and wait time."}
            </p>
          </div>

          <LoviCard padding="lg" className="space-y-6">
            {/* Preset Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {VIRAL_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`preset-${preset.id}`}
                    onClick={() => handlePresetClick(preset)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? "bg-[#5965E8] text-white shadow-[0_6px_16px_rgba(89,101,232,0.28)]"
                        : "bg-[#F3F3F7] text-[#6E6E7C] hover:bg-[#EBE9FB] hover:text-[#18181D]"
                    }`}
                  >
                    {locale === "de" ? preset.labelDe : preset.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Input Form */}
            <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={urlOrInci}
                onChange={(e) => setUrlOrInci(e.target.value)}
                data-testid="sandbox-input"
                placeholder={
                  locale === "de"
                    ? "TikTok/Reel-Link oder Wirkstoffe (z. B. 0.5% Retinol, 7% Glykolsäure)…"
                    : "TikTok/Reel link or ingredients (e.g. 0.5% Retinol, 7% Glycolic Acid)…"
                }
                className="lovi-input flex-1 px-4 py-3.5 text-sm"
              />
              <LoviPrimaryButton
                type="submit"
                disabled={extracting}
                size="md"
                data-testid="sandbox-extract-btn"
              >
                {extracting ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>{locale === "de" ? "Analysiere…" : "Analyzing…"}</span>
                  </>
                ) : (
                  <>
                    <span>{locale === "de" ? "Routine prüfen" : "Check Routine"}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </LoviPrimaryButton>
            </form>

            {extractError && (
              <p className="text-sm text-[#D96052]">{extractError}</p>
            )}

            {/* Conflict Banner & 1-Tap Auto-Fix */}
            <div className="border-t border-[#18181D]/[0.07] pt-6">
              {routine.conflicts.length > 0 && !autoFixed ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-2 border-[#D96052]/70 pl-4 sm:pl-5 py-1">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-[#D96052] mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#18181D]">
                        {routine.conflicts[0].title}
                      </p>
                      <p className="text-xs leading-relaxed text-[#6E6E7C]">
                        {routine.conflicts[0].detail}
                      </p>
                    </div>
                  </div>
                  <LoviPrimaryButton
                    onClick={() => setAutoFixed(true)}
                    size="sm"
                    data-testid="sandbox-autofix-btn"
                    className="shrink-0"
                  >
                    {locale === "de" ? "In 4-Nächte-Plan trennen" : "Auto-Fix 4-Night Cycle"}
                  </LoviPrimaryButton>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-2 border-[#3FA66C]/70 pl-4 sm:pl-5 py-1">
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#18181D]">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#3FA66C]" />
                    <span>
                      {autoFixed
                        ? locale === "de"
                          ? "Entschärft — Wirkstoffe sind sauber auf 4 Nächte verteilt."
                          : "Resolved — clashing actives are now spaced across 4 calm nights."
                        : locale === "de"
                        ? "Konfliktfreie Routine — alle Schritte vertragen sich in einer Anwendung."
                        : "Calm match — all steps layer cleanly in a single session."}
                    </span>
                  </div>
                  {autoFixed && (
                    <button
                      type="button"
                      onClick={() => setAutoFixed(false)}
                      className="text-xs font-medium text-[#6E6E7C] hover:text-[#18181D] underline cursor-pointer shrink-0"
                    >
                      {locale === "de" ? "Original anzeigen" : "View original"}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Extracted Steps OR 4-Night Resolved Schedule */}
            <AnimatePresence mode="wait">
              {autoFixed && routine.resolvedSchedule.length > 0 ? (
                <motion.div
                  key="autofix-ledger"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  data-testid="autofix-schedule"
                  className="divide-y divide-[#18181D]/[0.07]"
                >
                  {routine.resolvedSchedule.map((night) => (
                    <div
                      key={night.night}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-4 first:pt-1 last:pb-1"
                    >
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="inline-flex items-center justify-center rounded-full bg-[#18181D] px-3 py-1 font-tabular text-xs font-medium text-white shrink-0">
                          {night.label}
                        </span>
                        <span className="font-medium text-sm text-[#18181D]">{night.focus}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#6E6E7C] sm:text-right">
                        {night.steps.join(" · ")}
                      </p>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key={`steps-${routine.id}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="divide-y divide-[#18181D]/[0.07]"
                >
                  {routine.steps.map((step, idx) => (
                    <div
                      key={`${step.order}-${step.name}`}
                      className="py-4 first:pt-1 last:pb-1 space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center rounded-full bg-[#18181D] px-2.5 py-0.5 font-tabular text-[11px] font-medium text-white">
                            {locale === "de" ? `Schritt ${idx + 1}` : `Step ${idx + 1}`}
                          </span>
                          <span className="text-sm sm:text-base font-semibold text-[#18181D]">
                            {step.name}
                          </span>
                          <span className="text-xs text-[#6E6E7C]">{step.productType}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#F3F3F7] px-2.5 py-1 font-tabular text-[11px] text-[#6E6E7C]">
                            {step.dosage}
                          </span>
                          {step.waitSeconds > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EBE9FB] px-2.5 py-1 font-tabular text-[11px] font-medium text-[#5965E8]">
                              <Clock className="h-3 w-3" />
                              {step.waitSeconds}s
                            </span>
                          )}
                        </div>
                      </div>

                      {step.notes && (
                        <p className="pl-[3.6rem] max-w-2xl text-xs leading-relaxed text-[#6E6E7C]">
                          {step.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </LoviCard>
        </section>

        {/* SECTION 3: 2-ACTIVE COMPATIBILITY MIXER */}
        <section id="active-mixer" className="py-12 sm:py-16 scroll-mt-24">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-editorial text-3xl sm:text-[2.4rem] leading-[1.1] text-[#18181D]">
                {locale === "de"
                  ? "Vertragen sich zwei Wirkstoffe?"
                  : "Can these two actives share a night?"}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#6E6E7C]">
                {locale === "de"
                  ? "Prüfe sofort pH-Abstand, Reizrisiko und die beste Reihenfolge für über 30 häufige Kombinationen."
                  : "Check pH compatibility, barrier stress, and exact spacing across 30+ everyday ingredient pairings."}
              </p>
              <div className="pt-2">
                <Link
                  href="/pair"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5965E8] hover:underline"
                >
                  <span>
                    {locale === "de" ? "Alle 34 Wirkstoff-Guides ansehen" : "Browse all 34 pairing guides"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LoviCard padding="lg" className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-[#6E6E7C]">
                      {locale === "de" ? "Erster Wirkstoff" : "First active"}
                    </span>
                    <select
                      value={activeA}
                      onChange={(e) => setActiveA(e.target.value)}
                      className="lovi-input w-full px-3.5 py-3 text-sm font-medium"
                    >
                      {SKINCARE_ACTIVES.map((a) => (
                        <option key={a.id} value={a.id}>
                          {locale === "de" ? a.nameDe : a.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-[#6E6E7C]">
                      {locale === "de" ? "Zweiter Wirkstoff" : "Second active"}
                    </span>
                    <select
                      value={activeB}
                      onChange={(e) => setActiveB(e.target.value)}
                      className="lovi-input w-full px-3.5 py-3 text-sm font-medium"
                    >
                      {SKINCARE_ACTIVES.map((a) => (
                        <option key={a.id} value={a.id}>
                          {locale === "de" ? a.nameDe : a.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Verdict Inset */}
                <div
                  className={`border-l-2 pl-4 sm:pl-5 py-1 space-y-2.5 ${
                    pairVerdict.severity === "clash"
                      ? "border-[#D96052]/70"
                      : pairVerdict.severity === "caution"
                      ? "border-[#B87D2B]/60"
                      : "border-[#3FA66C]/70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        pairVerdict.severity === "clash"
                          ? "text-[#D96052]"
                          : pairVerdict.severity === "caution"
                          ? "text-[#9A6218]"
                          : "text-[#3FA66C]"
                      }`}
                    >
                      {pairVerdict.severity === "clash"
                        ? locale === "de"
                          ? "Lieber trennen"
                          : "Separate sessions"
                        : pairVerdict.severity === "caution"
                        ? locale === "de"
                          ? "Mit Abstand anwenden"
                          : "Use with spacing"
                        : locale === "de"
                        ? "Harmonisches Duo"
                        : "Calm match"}
                    </span>
                    <span className="font-tabular text-xs text-[#6E6E7C]">
                      {locale === "de" ? pairVerdict.waitTipDe : pairVerdict.waitTipEn}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#18181D]">{locale === "de" ? pairVerdict.titleDe : pairVerdict.titleEn}</p>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#6E6E7C]">
                    {locale === "de" ? pairVerdict.reasonDe : pairVerdict.reasonEn}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/start?actives=${encodeURIComponent(`${activeA},${activeB}`)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5965E8] hover:underline"
                    >
                      <span>
                        {locale === "de" ? "In meinen Plan übernehmen" : "Schedule into my routine"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/pair/${pairSlug}`}
                      className="text-xs font-medium text-[#6E6E7C] hover:text-[#18181D] underline"
                    >
                      {locale === "de" ? "Layering-Guide öffnen" : "Read layering guide"}
                    </Link>
                  </div>
                </div>
              </LoviCard>
            </div>
          </div>
        </section>

        {/* SECTION 4: EDITORIAL iOS CRAFT SPLIT (Zero 3-Card SaaS Bento) */}
        <section id="ios-craft" className="py-12 sm:py-16 scroll-mt-24">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-editorial text-3xl sm:text-[2.5rem] leading-[1.08] text-[#18181D]">
                {locale === "de"
                  ? "Für ruhige Morgen und entspannte Abende auf dem iPhone."
                  : "Built for quiet mornings and unhurried evenings on iPhone."}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#6E6E7C]">
                {locale === "de"
                  ? "Kein überladenes Dashboard, keine grellen Alarme — nur dein heutiger Plan, sanfte Timer und dein Regal im Griff."
                  : "No cluttered dashboards or harsh alerts — just today's steps, quiet timers, and the bottles already on your shelf."}
              </p>
              <div className="pt-2">
                <LoviPrimaryButton href="/start" size="md">
                  <span>{locale === "de" ? "Persönlichen Plan erstellen" : "Create my routine"}</span>
                  <ArrowRight className="h-4 w-4" />
                </LoviPrimaryButton>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LoviCard padding="lg" className="divide-y divide-[#18181D]/[0.07]">
                <div className="pb-6 flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EBE9FB] text-[#5965E8]">
                    <Sun className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-tabular text-xs font-medium text-[#EE8CAE]">01</span>
                      <h3 className="text-base font-semibold text-[#18181D]">
                        {locale === "de" ? "Ein-Tap-Share aus TikTok & Reels" : "One-tap share from TikTok & Reels"}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#6E6E7C]">
                      {locale === "de"
                        ? "Teile jedes Video über das iOS-Teilen-Menü an Mirrie. Produktreihenfolge, Konzentration und Einziehzeiten werden automatisch erkannt."
                        : "Send any video from the iOS Share Sheet straight to Mirrie. Step order, active percentages, and wait times are organized automatically."}
                    </p>
                  </div>
                </div>

                <div className="py-6 flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FCEAF1] text-[#EE8CAE]">
                    <Moon className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-tabular text-xs font-medium text-[#EE8CAE]">02</span>
                      <h3 className="text-base font-semibold text-[#18181D]">
                        {locale === "de" ? "Sanftes 4-Nächte-Cycling statt Reizung" : "Gentle 4-night cycling instead of irritation"}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#6E6E7C]">
                      {locale === "de"
                        ? "Exfoliation, Retinoid und zwei Erholungsnächte rotieren automatisch — deine Barriere bleibt ruhig und ausgeglichen."
                        : "Exfoliation, retinoid, and two barrier-recovery nights rotate on their own so your skin stays calm and consistent."}
                    </p>
                  </div>
                </div>

                <div className="pt-6 flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FBF2E0] text-[#B87D2B]">
                    <Droplets className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-tabular text-xs font-medium text-[#EE8CAE]">03</span>
                      <h3 className="text-base font-semibold text-[#18181D]">
                        {locale === "de" ? "Dynamic Island für Einzieh- & Aushärtezeiten" : "Dynamic Island for wait times & LED cures"}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#6E6E7C]">
                      {locale === "de"
                        ? "Ob 60 Sekunden Vitamin-C-Pause, 4 Minuten Bond-Maske oder 60 Sekunden BIAB-Lampe — dein Timer läuft leise auf dem Sperrbildschirm mit."
                        : "Whether it is a 60-second Vitamin C pause, a 4-minute hair bond mask, or a 60-second BIAB cure, your timer stays gently on your Lock Screen."}
                    </p>
                  </div>
                </div>
              </LoviCard>
            </div>
          </div>
        </section>

        {/* SECTION 5: CALM EDITORIAL FAQ */}
        <section id="faq" className="py-12 sm:py-16 scroll-mt-24">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#18181D] text-center">
              {locale === "de" ? "Häufige Fragen" : "Common questions"}
            </h2>

            <div className="divide-y divide-[#18181D]/[0.08] border-t border-b border-[#18181D]/[0.08]">
              {[
                {
                  qEn: "How does Mirrie check ingredient conflicts?",
                  qDe: "Wie prüft Mirrie Wirkstoff-Konflikte?",
                  aEn: "Mirrie evaluates 64 cosmetic layering rules — including pH gaps, exfoliant + retinoid overlap, and copper peptide oxidation — and suggests a calmer split across morning and evening or a 4-night cycle.",
                  aDe: "Mirrie prüft 64 kosmetische Layering-Regeln — darunter pH-Abstände, Säure-Retinoid-Überlappungen und Kupferpeptid-Oxidation — und schlägt eine sanfte Aufteilung auf Morgen, Abend oder 4 Nächte vor.",
                },
                {
                  qEn: "Does my web subscription sync directly to the iOS app?",
                  qDe: "Wird mein Web-Abo direkt mit der iOS-App synchronisiert?",
                  aEn: "Yes. Right after checkout you receive a 1-tap iPhone activation link and a 6-character pairing code synced with RevenueCat, so Mirrie Pro is active immediately.",
                  aDe: "Ja. Direkt nach dem Abschluss erhältst du einen 1-Tap-Aktivierungslink für dein iPhone sowie einen 6-stelligen Kopplungscode über RevenueCat.",
                },
                {
                  qEn: "How easy is it to cancel?",
                  qDe: "Wie einfach kann ich kündigen?",
                  aEn: "You can cancel online in two clicks anytime at /cancel using your email address or pairing code — no phone calls or support emails needed.",
                  aDe: "Du kannst jederzeit online in zwei Klicks unter /cancel mit deiner E-Mail-Adresse oder deinem Kopplungscode kündigen (§ 312k BGB).",
                },
              ].map((item) => (
                <div key={item.qEn} className="py-6 space-y-2">
                  <h3 className="text-base font-semibold text-[#18181D]">
                    {locale === "de" ? item.qDe : item.qEn}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6E6E7C]">
                    {locale === "de" ? item.aDe : item.aEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
