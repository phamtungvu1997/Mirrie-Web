"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check, Sparkles, AlertTriangle, ShieldCheck, Clock, ExternalLink } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Sculpted3DIconOrb } from "@/components/peach-glaze/Sculpted3DIconOrb";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useI18n } from "@/lib/i18n";
import { APP_STORE_URL } from "@/config/brand";
import {
  SKINCARE_ACTIVES,
  evaluateActivePair,
  extractAndAnalyzeRoutine,
  type BeautyDomain,
  type ExtractedRoutineResult,
} from "@/lib/routine-and-ingredient-engine";

type PreviewMode = "am" | "pm" | "hair" | "nails";

const PREVIEW_MODES: Record<
  PreviewMode,
  {
    warmth: number;
    labelEn: string;
    labelDe: string;
    islandEn: string;
    islandDe: string;
    titleEn: string;
    titleDe: string;
    steps: { name: string; conc: string; dose: string; done?: boolean }[];
  }
> = {
  am: {
    warmth: 0.92,
    labelEn: "AM Skincare",
    labelDe: "AM Skincare",
    islandEn: "Vitamin C Dry-Down · 01:00",
    islandDe: "Vitamin C Einziehzeit · 01:00",
    titleEn: "AM Barrier Glaze",
    titleDe: "AM Barriere-Glaze",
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
    islandEn: "Retinal Dry-Down · 01:30",
    islandDe: "Retinal Dry-Down · 01:30",
    titleEn: "Night 2 · Retinoid Glaze",
    titleDe: "Nacht 2 · Retinoid-Glaze",
    steps: [
      { name: "Gentle Gel Cleanser", conc: "pH 5.4", dose: "60s rinse", done: true },
      { name: "0.05% Retinal Serum", conc: "0.05%", dose: "Pea-size" },
      { name: "Ceramide + Squalane Seal", conc: "3:1:1", dose: "Rich veil" },
    ],
  },
  hair: {
    warmth: 0.62,
    labelEn: "Hair Wash Day",
    labelDe: "Hair Wash Day",
    islandEn: "Bond Mask · 04:00",
    islandDe: "Bond-Maske · 04:00",
    titleEn: "Wash Day 1 · Mirror Gloss",
    titleDe: "Waschtag 1 · Mirror Gloss",
    steps: [
      { name: "Rosemary Pre-Wash Oil", conc: "10m", dose: "2 droppers", done: true },
      { name: "Peptide Bond Builder", conc: "4m wait", dose: "2 pumps" },
      { name: "230°C Thermal Mist", conc: "Heat", dose: "4 mists" },
    ],
  },
  nails: {
    warmth: 0.78,
    labelEn: "Nail Studio",
    labelDe: "Nagel-Studio",
    islandEn: "BIAB LED Cure · 00:60",
    islandDe: "BIAB LED Cure · 00:60",
    titleEn: "At-Home BIAB Glaze Set",
    titleDe: "At-Home BIAB Glaze Set",
    steps: [
      { name: "Dehydrator + Primer", conc: "30s air", dose: "Thin coat", done: true },
      { name: "BIAB Slip + Apex Bead", conc: "10s+60s", dose: "48W LED" },
      { name: "No-Wipe Peach Top Coat", conc: "60s LED", dose: "Cap edge" },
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
    labelEn: "7-Step Glass Skin PM (Clash Detected)",
    labelDe: "7-Step Glass Skin PM (Konflikt erkannt)",
    domain: "skincare",
    url: "https://www.tiktok.com/@glassskin.lab/video/7440123456789",
    caption: "7% Glycolic Acid toner, 0.5% Retinol serum, 10% Niacinamide, Hyaluronic Acid, Ceramides",
  },
  {
    id: "retinal-glycolic",
    labelEn: "Derm Retinal + Glycolic Fix",
    labelDe: "Derm Retinal + Glykolsäure Fix",
    domain: "skincare",
    url: "https://www.instagram.com/reel/DermRetinalFix/",
    caption: "0.05% Retinal, 7% Glycolic Acid, Copper Peptides, 15% Vitamin C L-Ascorbic Acid, Panthenol",
  },
  {
    id: "hair-wash",
    labelEn: "Glossy Hair Wash-Day Cycle",
    labelDe: "Glossy Hair Wash-Day Zyklus",
    domain: "hair",
    url: "https://www.tiktok.com/@hairgloss.ritual/video/7440987654321",
    caption: "Rosemary pre-wash scalp oil, clarifying shampoo, peptide bond builder 4 min, keratin protein mask, moisture mask, heat protectant",
  },
  {
    id: "biab-nails",
    labelEn: "At-Home BIAB Gel Nail Prep",
    labelDe: "At-Home BIAB Gel-Nagel Prep",
    domain: "nails",
    url: "https://youtube.com/shorts/biabNailPrepDemo",
    caption: "Dry cuticle prep, nail dehydrator, acid-free primer, rubber base coat, BIAB builder gel apex 10s flash cure + 60s full LED cure, top coat, cuticle oil",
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
  const [previewMode, setPreviewMode] = useState<PreviewMode>("pm");
  const [urlOrInci, setUrlOrInci] = useState(VIRAL_PRESETS[0].caption);
  const [activePresetId, setActivePresetId] = useState(VIRAL_PRESETS[0].id);
  const [routine, setRoutine] = useState<ExtractedRoutineResult>(INITIAL_DEMO);
  const [extracting, setExtracting] = useState(false);
  const [autoFixed, setAutoFixed] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  // 2-Active Compatibility Mixer state
  const [activeA, setActiveA] = useState("retinol");
  const [activeB, setActiveB] = useState("glycolic-acid");

  const activePreview = PREVIEW_MODES[previewMode];
  const pairVerdict = evaluateActivePair(activeA, activeB);
  const pairSlug = `${activeA}-and-${activeB}`;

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
    const isUrl = /^https?:///i.test(trimmed);
    setActivePresetId("custom");
    void runExtraction(isUrl ? { url: trimmed } : { rawCaptionOrInci: trimmed });
  }

  return (
    <div className="relative min-h-screen">
      <VelvetStudioShaderCanvas keyLightWarmth={activePreview.warmth} />
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* HERO SECTION */}
        <section className="pt-10 pb-14 sm:pt-16 sm:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FAD4C8]/30 bg-[#3A1045]/60 px-3.5 py-1.5 text-xs font-medium text-[#FAD4C8] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#E89382]" />
                <span>
                  {locale === "de"
                    ? "Peach Glaze 3D · Native iOS 18+ Routine-Engine"
                    : "Peach Glaze 3D · Native iOS 18+ Routine Engine"}
                </span>
              </div>

              <h1 className="font-editorial text-4xl leading-[1.04] sm:text-6xl lg:text-[64px]">
                {locale === "de"
                  ? "Verwandle gespeicherte Beauty-Videos in Routinen, die du wirklich lebst."
                  : "Turn saved beauty videos into sculptural routines you actually follow."}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#CBB2CE] sm:text-lg">
                {locale === "de"
                  ? "Teile jedes Skincare-, Hair- oder Nail-Video von TikTok, Reels oder Shorts an Mirrie. Erhalte sofort eine Schritt-für-Schritt-Routine — geprüft auf 60+ Wirkstoff-Konflikte und sekundengenau getimed."
                  : "Share any skincare, hair, or nail video from TikTok, Reels, or Shorts to Mirrie. Get an instant step-by-step routine—checked for active clashes and timed down to the second."}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <SculptedPeachGlazeButton href="/start" size="lg" data-testid="hero-quiz-cta">
                  {locale === "de" ? "45-Sek. Routine-Quiz starten" : "Take 45-Sec Routine Quiz"}
                  <ArrowRight className="h-4 w-4" />
                </SculptedPeachGlazeButton>

                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAD4C8]/30 bg-[#1C0626]/70 px-5 py-3.5 text-sm font-medium text-[#FFF6F3] backdrop-blur-md hover:border-[#FAD4C8]/65 transition-colors"
                >
                  <span>{locale === "de" ? "Im App Store laden" : "Download on App Store"}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#FAD4C8]" />
                </a>
              </div>

              <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl border border-[#FAD4C8]/20 bg-[#1C0626]/55 px-4 py-2.5 text-xs text-[#CBB2CE] backdrop-blur-md">
                <span className="font-tabular font-semibold text-[#FAD4C8]">€120–€350/yr</span>
                <span>
                  {locale === "de"
                    ? "typisch gerettet aus ungenutzten Badezimmer-Flakons durch Shelf-Match."
                    : "typically rescued from forgotten vanity-shelf bottles via instant Shelf Match."}
                </span>
              </div>
            </div>

            {/* RIGHT: 3D-FRAMED IPHONE 16 PRO PREVIEW */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="mb-4 flex flex-wrap justify-center gap-2">
                {(Object.keys(PREVIEW_MODES) as PreviewMode[]).map((mode) => {
                  const active = previewMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPreviewMode(mode)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? "bg-[#E89382] text-[#1C0626] shadow-[0_6px_18px_rgba(232,147,130,0.4)]"
                          : "border border-[#FAD4C8]/25 bg-[#1C0626]/65 text-[#CBB2CE] hover:text-[#FFF6F3]"
                      }`}
                    >
                      {locale === "de" ? PREVIEW_MODES[mode].labelDe : PREVIEW_MODES[mode].labelEn}
                    </button>
                  );
                })}
              </div>

              <div
                className="relative w-full max-w-[332px] rounded-[46px] p-3"
                style={{
                  background:
                    "linear-gradient(145deg, rgba(250, 212, 200, 0.34) 0%, rgba(58, 16, 69, 0.85) 36%, rgba(28, 6, 38, 0.96) 100%)",
                  boxShadow:
                    "14px 28px 60px rgba(11, 1, 16, 0.78), inset 0 1.5px 2px rgba(250, 212, 200, 0.65)",
                }}
              >
                <div
                  className="relative overflow-hidden rounded-[38px] px-4 pt-3 pb-5"
                  style={{
                    background:
                      "radial-gradient(95% 65% at 15% 6%, rgba(232, 147, 130, 0.24), transparent 62%), linear-gradient(155deg, #3A1045 0%, #240831 52%, #1C0626 100%)",
                  }}
                >
                  {/* Dynamic Island Capsule */}
                  <div className="mx-auto mb-5 flex items-center justify-between gap-2 rounded-full border border-[#FAD4C8]/25 bg-[#120319]/95 px-3.5 py-1.5 shadow-lg">
                    <span className="h-2 w-2 rounded-full bg-[#E89382] animate-pulse" />
                    <span className="font-tabular text-[11px] font-medium text-[#FAD4C8] truncate">
                      {locale === "de" ? activePreview.islandDe : activePreview.islandEn}
                    </span>
                  </div>

                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#CBB2CE]">Mirrie Vanity</p>
                      <h2 className="font-editorial text-2xl text-[#FFF6F3]">
                        {locale === "de" ? activePreview.titleDe : activePreview.titleEn}
                      </h2>
                    </div>
                    <Sculpted3DIconOrb
                      variant={
                        previewMode === "hair"
                          ? "hair-wave"
                          : previewMode === "nails"
                          ? "nail-dome"
                          : "droplet"
                      }
                      size={40}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={previewMode}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-2.5"
                    >
                      {activePreview.steps.map((step, idx) => (
                        <div
                          key={step.name}
                          className="rounded-2xl border border-[#FAD4C8]/22 bg-[#1C0626]/68 px-3.5 py-3 backdrop-blur-md flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-[#FFF6F3] truncate">
                              {idx + 1}. {step.name}
                            </p>
                            <p className="font-tabular text-[11px] text-[#CBB2CE]">
                              {step.conc} · {step.dose}
                            </p>
                          </div>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                              step.done
                                ? "border-[#FAD4C8]/70 bg-[#E89382] text-[#1C0626]"
                                : "border-[#FAD4C8]/30 bg-[#3A1045]/60 text-[#FAD4C8]"
                            }`}
                          >
                            {step.done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
                          </span>
                        </div>
                      ))}
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-4 rounded-2xl border border-[#B8EAD8]/30 bg-[#B8EAD8]/10 px-3 py-2 text-[11px] text-[#B8EAD8] flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {locale === "de"
                        ? "0 Wirkstoff-Konflikte · Barriere geschützt"
                        : "0 Active Clashes · Barrier Guarded"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE LIVE EXTRACTION SANDBOX */}
        <section id="live-import" className="py-12 sm:py-16">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-tabular text-xs uppercase tracking-[0.18em] text-[#FAD4C8]">
                {locale === "de" ? "Live-Extraktion · Echtzeit-Engine" : "Live Extraction · Real-Time Engine"}
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl mt-1">
                {locale === "de"
                  ? "TikTok, Reels & INCI sofort zerlegen"
                  : "Break down any TikTok, Reel, or INCI list"}
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#CBB2CE]">
              {locale === "de"
                ? "Teste unsere deterministische 60+-Wirkstoff-Engine direkt im Browser — identisch mit MirrieCore auf iOS."
                : "Test our deterministic 60+ active engine live — synchronized 1:1 with MirrieCore on iOS."}
            </p>
          </div>

          <FrostedIridescentCard padding="lg">
            {/* Viral Preset Chips */}
            <div className="flex flex-wrap gap-2 mb-5">
              {VIRAL_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`preset-${preset.id}`}
                    onClick={() => handlePresetClick(preset)}
                    className={`rounded-full px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? "bg-[#E89382]/25 border border-[#FAD4C8]/75 text-[#FFF6F3] shadow-[0_4px_16px_rgba(232,147,130,0.22)]"
                        : "border border-[#FAD4C8]/20 bg-[#1C0626]/60 text-[#CBB2CE] hover:border-[#FAD4C8]/50 hover:text-[#FFF6F3]"
                    }`}
                  >
                    {locale === "de" ? preset.labelDe : preset.labelEn}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleManualSubmit} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={urlOrInci}
                onChange={(e) => setUrlOrInci(e.target.value)}
                placeholder={
                  locale === "de"
                    ? "TikTok / Reels / Shorts Link oder INCI-Liste einfügen..."
                    : "Paste TikTok / Reels / Shorts URL or raw INCI ingredients..."
                }
                className="glaze-input flex-1 px-4 py-3.5 text-sm"
                aria-label="Social URL or INCI list"
              />
              <SculptedPeachGlazeButton type="submit" disabled={extracting} data-testid="extract-submit-btn">
                {extracting
                  ? locale === "de"
                    ? "Analysiere…"
                    : "Extracting…"
                  : locale === "de"
                  ? "Routine prüfen"
                  : "Extract Routine"}
              </SculptedPeachGlazeButton>
            </form>

            {extractError && (
              <p className="mt-3 text-sm text-[#F4AE78]">{extractError}</p>
            )}

            {/* Extraction Output */}
            <div className="mt-7 space-y-5" data-testid="extraction-results">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FAD4C8]/15 pb-4">
                <div>
                  <span className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#FAD4C8]">
                    {routine.domain.toUpperCase()} · {routine.steps.length}{" "}
                    {locale === "de" ? "Schritte" : "Steps"} · {routine.shelfMatchCount}{" "}
                    {locale === "de" ? "Shelf-Matches" : "Shelf Matches"}
                  </span>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#FFF6F3] mt-0.5">
                    {routine.title}
                  </h3>
                </div>

                {routine.conflicts.length > 0 && (
                  <SculptedPeachGlazeButton
                    size="sm"
                    onClick={() => setAutoFixed((v) => !v)}
                    data-testid="autofix-btn"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {autoFixed
                      ? locale === "de"
                        ? "Original-Schritte zeigen"
                        : "Show Raw Video Steps"
                      : locale === "de"
                      ? "1-Tap Auto-Fix Zeitplan"
                      : "1-Tap Auto-Fix Schedule"}
                  </SculptedPeachGlazeButton>
                )}
              </div>

              {/* Conflict Banner */}
              {routine.conflicts.length > 0 && !autoFixed && (
                <div className="space-y-2.5">
                  {routine.conflicts.map((conflict) => (
                    <div
                      key={conflict.id}
                      className="rounded-2xl border border-[#F4AE78]/45 bg-[#F4AE78]/12 p-4 flex items-start gap-3"
                    >
                      <AlertTriangle className="h-5 w-5 shrink-0 text-[#F4AE78] mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#FFF6F3]">{conflict.title}</p>
                        <p className="text-xs leading-relaxed text-[#FAD4C8]/90">{conflict.detail}</p>
                        <p className="text-xs text-[#B8EAD8]">→ {conflict.fixSummary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* AM SPF Alert */}
              {routine.amSpfAlert && routine.amSpfMessage && (
                <div className="rounded-2xl border border-[#FAD4C8]/30 bg-[#E89382]/12 px-4 py-3 text-xs text-[#FAD4C8] flex items-center gap-2.5">
                  <Sculpted3DIconOrb variant="shield" size={28} />
                  <span>{routine.amSpfMessage}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {autoFixed ? (
                  <motion.div
                    key="resolved-schedule"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
                    data-testid="resolved-schedule-grid"
                  >
                    {routine.resolvedSchedule.map((night) => (
                      <div
                        key={night.night}
                        className="rounded-2xl border border-[#B8EAD8]/35 bg-[#1C0626]/75 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-tabular text-xs font-semibold text-[#B8EAD8]">
                            {night.label}
                          </span>
                          <Check className="h-4 w-4 text-[#B8EAD8]" />
                        </div>
                        <p className="text-xs text-[#FAD4C8]">{night.focus}</p>
                        <ul className="space-y-1.5 text-xs text-[#FFF6F3]/90">
                          {night.steps.map((s) => (
                            <li key={s} className="flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#E89382]" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div
                    key="raw-steps"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  >
                    {routine.steps.map((step) => (
                      <div
                        key={step.order}
                        className="rounded-2xl border border-[#FAD4C8]/20 bg-[#1C0626]/65 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-tabular text-xs font-semibold text-[#FAD4C8]">
                            STEP 0{step.order}
                          </span>
                          {step.timerLabel && (
                            <span className="font-tabular rounded-full border border-[#FAD4C8]/25 bg-[#3A1045]/75 px-2.5 py-0.5 text-[11px] text-[#FAD4C8]">
                              ⏱ {step.timerLabel}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-[#FFF6F3]">{step.name}</p>
                        <p className="text-xs text-[#CBB2CE] leading-relaxed">{step.notes}</p>
                        <div className="flex items-center justify-between pt-1 text-[11px]">
                          <span className="font-tabular text-[#E89382]">{step.dosage}</span>
                          {step.shelfMatched && (
                            <span className="text-[#B8EAD8]">
                              ✓ {locale === "de" ? "Auf deinem Regal" : "On Your Shelf"}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-[11px] text-[#CBB2CE]/75">{routine.cosmeticDisclaimer}</p>
            </div>
          </FrostedIridescentCard>
        </section>

        {/* INTERACTIVE 2-ACTIVE COMPATIBILITY MIXER */}
        <section id="active-mixer" className="py-12 sm:py-16">
          <div className="mb-6">
            <p className="font-tabular text-xs uppercase tracking-[0.18em] text-[#FAD4C8]">
              {locale === "de" ? "60+ Wirkstoff-Graph" : "60+ Active Graph"}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl mt-1">
              {locale === "de"
                ? "Kann ich diese zwei Wirkstoffe heute layern?"
                : "Can I layer these two actives tonight?"}
            </h2>
          </div>

          <FrostedIridescentCard padding="lg">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#CBB2CE] mb-2">
                  {locale === "de" ? "Wirkstoff A" : "Active A"}
                </label>
                <select
                  value={activeA}
                  onChange={(e) => setActiveA(e.target.value)}
                  className="glaze-input w-full px-4 py-3 text-sm"
                  aria-label="Active A"
                >
                  {SKINCARE_ACTIVES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {locale === "de" ? a.nameDe : a.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#CBB2CE] mb-2">
                  {locale === "de" ? "Wirkstoff B" : "Active B"}
                </label>
                <select
                  value={activeB}
                  onChange={(e) => setActiveB(e.target.value)}
                  className="glaze-input w-full px-4 py-3 text-sm"
                  aria-label="Active B"
                >
                  {SKINCARE_ACTIVES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {locale === "de" ? a.nameDe : a.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className={`mt-6 rounded-2xl border p-5 ${
                pairVerdict.severity === "clash"
                  ? "border-[#F4AE78]/50 bg-[#F4AE78]/12"
                  : pairVerdict.severity === "caution"
                  ? "border-[#FAD4C8]/40 bg-[#E89382]/14"
                  : "border-[#B8EAD8]/45 bg-[#B8EAD8]/10"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-tabular rounded-full border border-current px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#FFF6F3]">
                  {pairVerdict.severity}
                </span>
                <Link
                  href={`/pair/${pairSlug}`}
                  className="text-xs font-medium text-[#FAD4C8] hover:underline inline-flex items-center gap-1"
                >
                  {locale === "de" ? "Vollständige Layering-Tabelle ansehen" : "Open full layering table"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <h3 className="font-editorial text-2xl text-[#FFF6F3] mt-3">
                {locale === "de" ? pairVerdict.titleDe : pairVerdict.titleEn}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#FFF6F3]/85">
                {locale === "de" ? pairVerdict.reasonDe : pairVerdict.reasonEn}
              </p>
              <p className="mt-3 font-tabular text-xs text-[#FAD4C8]">
                ⏱ {locale === "de" ? pairVerdict.waitTipDe : pairVerdict.waitTipEn}
              </p>
            </div>
          </FrostedIridescentCard>
        </section>

        {/* NATIVE iOS CRAFT BENTO GRID */}
        <section id="ios-craft" className="py-12 sm:py-16">
          <div className="mb-8">
            <p className="font-tabular text-xs uppercase tracking-[0.18em] text-[#FAD4C8]">
              {locale === "de" ? "Gebaut für iOS 18+" : "Built for iOS 18+"}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl mt-1">
              {locale === "de"
                ? "Skulpturales iOS-Handwerk auf deinem Badezimmer-Regal"
                : "Sculptural iOS craft on your vanity shelf"}
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <FrostedIridescentCard className="flex flex-col justify-between gap-4">
              <Sculpted3DIconOrb variant="spark" size={52} />
              <div>
                <h3 className="font-editorial text-2xl text-[#FFF6F3]">
                  {locale === "de" ? "1-Tap TikTok Share Sheet" : "1-Tap TikTok Share Sheet"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Tippe in TikTok, Reels oder Shorts auf Teilen → Mirrie. App-Group SwiftData übergibt Schritte sofort an dein Deck."
                    : "Tap Share → Mirrie inside TikTok, Reels, or Shorts. Shared App Group SwiftData lands every step straight into your vanity deck."}
                </p>
              </div>
            </FrostedIridescentCard>

            <FrostedIridescentCard className="flex flex-col justify-between gap-4">
              <Sculpted3DIconOrb variant="timer" size={52} />
              <div>
                <h3 className="font-editorial text-2xl text-[#FFF6F3]">
                  {locale === "de" ? "Dynamic Island & Lock Screen Timer" : "Dynamic Island & Lock Screen Timers"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Sekundengenaue Countdowns für Retinal Dry-Down (90s), Bond-Masken (4m) und BIAB LED-Cures (10s / 60s)."
                    : "Live Activities count down Retinal dry-downs (90s), bond masks (4m), and BIAB 10s flash / 60s full LED cures hands-free."}
                </p>
              </div>
            </FrostedIridescentCard>

            <FrostedIridescentCard className="flex flex-col justify-between gap-4">
              <Sculpted3DIconOrb variant="dropper" size={52} />
              <div>
                <h3 className="font-editorial text-2xl text-[#FFF6F3]">
                  {locale === "de" ? "3D Vanity Shelf & PAO Tracker" : "3D Vanity Shelf & PAO Tracker"}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Verfolge 6M / 12M Haltbarkeit nach Öffnung und rette typischerweise €120–€350/Jahr an halbvollen Flakons."
                    : "Track 6M / 12M Period-After-Opening rings and match viral videos to bottles you already own — rescuing €120–€350/yr."}
                </p>
              </div>
            </FrostedIridescentCard>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section id="faq" className="py-12">
          <FrostedIridescentCard padding="lg">
            <h2 className="font-editorial text-3xl sm:text-4xl mb-6">
              {locale === "de" ? "Häufige Fragen" : "Frequently Asked Questions"}
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-[#FAD4C8]">
                  {locale === "de"
                    ? "Wie schalte ich mein Web-Abo in der iOS App frei?"
                    : "How does my Web subscription unlock the iOS app?"}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Direkt nach dem Checkout erhältst du einen 1-Tap Universal Link und einen 6-stelligen Kopplungscode (z. B. M7K-9P2), der über RevenueCat sofort Pro freischaltet."
                    : "Immediately after checkout you receive a 1-tap Universal Link plus a 6-character pairing code (e.g. M7K-9P2) synced to RevenueCat for instant Pro unlock."}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#FAD4C8]">
                  {locale === "de"
                    ? "Kann ich mein Abo jederzeit online kündigen?"
                    : "Can I cancel online in 2 clicks?"}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Ja. Über unseren gesetzlichen § 312k BGB Kündigungs-Flow unter /cancel kannst du dein Abo jederzeit in zwei Klicks beenden."
                    : "Yes. Our § 312k BGB cancellation flow at /cancel lets you look up and cancel any web subscription in two clicks."}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#FAD4C8]/15 pt-6">
              <p className="font-editorial text-2xl text-[#FFF6F3]">
                {locale === "de"
                  ? "Bereit für deinen konfliktfreien 4-Nächte-Zyklus?"
                  : "Ready for your conflict-free 4-night cycle?"}
              </p>
              <SculptedPeachGlazeButton href="/start">
                {locale === "de" ? "Persönlichen Plan starten →" : "Build My Routine →"}
              </SculptedPeachGlazeButton>
            </div>
          </FrostedIridescentCard>
        </section>
      </main>

      <Footer />
    </div>
  );
}
