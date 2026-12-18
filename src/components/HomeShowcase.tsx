"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check, AlertTriangle, ShieldCheck, Clock, ExternalLink, RefreshCw } from "lucide-react";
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
    labelDe: "Glossy Hair Waschtag",
    domain: "hair",
    url: "https://www.tiktok.com/@glossyhair/video/7440999888777",
    caption: "Rosemary pre-wash scalp oil, clarifying shampoo, peptide bond builder 4m, keratin protein mask, moisture mask, heat protectant",
  },
  {
    id: "biab-nails",
    labelEn: "At-Home BIAB Gel Prep",
    labelDe: "At-Home BIAB Gel-Prep",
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
  const [previewMode, setPreviewMode] = useState<PreviewMode>("pm");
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
    const isUrl = /^https?:\/\//i.test(trimmed);
    setActivePresetId("custom");
    void runExtraction(isUrl ? { url: trimmed } : { rawCaptionOrInci: trimmed });
  }

  return (
    <div className="relative min-h-screen">
      <VelvetStudioShaderCanvas keyLightWarmth={activePreview.warmth} />
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* HERO SECTION */}
        <section className="pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <p className="font-tabular text-xs tracking-[0.14em] uppercase text-[#FAD4C8]/85">
                {locale === "de"
                  ? "iOS 18+ · Skincare, Hair & Nail Cycling"
                  : "iOS 18+ · Skincare, Hair & Nail Cycling"}
              </p>

              <h1 className="font-editorial text-4xl leading-[1.06] sm:text-6xl lg:text-[62px]">
                {locale === "de"
                  ? "Gespeicherte Beauty-Videos, geordnet in Routinen die wirken."
                  : "Turn saved beauty videos into routines you actually follow."}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#CBB2CE] sm:text-[17px]">
                {locale === "de"
                  ? "Teile jedes Skincare-, Hair- oder Nail-Video von TikTok, Reels oder Shorts an Mirrie. Du erhältst sofort eine klare Schrittfolge — geprüft gegen 60+ Wirkstoff-Regeln und sekundengenau getimed."
                  : "Share any skincare, hair, or nail video from TikTok, Reels, or Shorts to Mirrie. Get a clear step-by-step routine—checked against 60+ active rules and timed down to the second."}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <SculptedPeachGlazeButton href="/start" size="lg" data-testid="hero-quiz-cta">
                  <span>{locale === "de" ? "45-Sekunden Routine-Quiz" : "Take 45-sec Routine Quiz"}</span>
                  <ArrowRight className="h-4 w-4" />
                </SculptedPeachGlazeButton>

                <a
                  href={APP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAD4C8]/30 bg-[#23092F]/55 px-5 py-3.5 text-sm font-medium text-[#FFF6F3] backdrop-blur-md transition-colors hover:border-[#FAD4C8]/65 hover:bg-[#3A1045]/60"
                >
                  <span>{locale === "de" ? "Im App Store laden" : "Download on App Store"}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#FAD4C8]" />
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#CBB2CE]/90 border-t border-[#FAD4C8]/12 max-w-xl">
                <span className="font-tabular text-[#FAD4C8]">€120–€350 / yr</span>
                <span>
                  {locale === "de"
                    ? "typischerweise gerettet aus vergessenen Produkten im Badschrank"
                    : "typically rescued from half-used bottles sitting on your vanity"}
                </span>
              </div>
            </div>

            {/* Interactive iPhone 16 Pro Preview — concentric bezel geometry */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="mb-4 flex flex-wrap justify-center gap-1.5" role="tablist" aria-label="Routine preview mode">
                {(Object.keys(PREVIEW_MODES) as PreviewMode[]).map((mode) => {
                  const active = previewMode === mode;
                  const item = PREVIEW_MODES[mode];
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPreviewMode(mode)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? "bg-[#E89382] text-[#1C0626] font-semibold shadow-[0_6px_18px_rgba(232,147,130,0.30)]"
                          : "text-[#CBB2CE] hover:text-[#FFF6F3] bg-[#23092F]/50 border border-[#FAD4C8]/16"
                      }`}
                    >
                      {locale === "de" ? item.labelDe : item.labelEn}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full max-w-[332px] rounded-[42px] p-[9px] bg-gradient-to-br from-[#FAD4C8]/45 via-[#3A1045]/75 to-[#1C0626]/95 shadow-[12px_28px_64px_rgba(11,1,16,0.82)]">
                <div className="relative overflow-hidden rounded-[33px] bg-gradient-to-b from-[#300D3C] via-[#22072D] to-[#170420] px-5 pt-4 pb-6 border border-[#FAD4C8]/15">
                  {/* Dynamic Island */}
                  <div className="mx-auto mb-5 flex items-center justify-between rounded-full bg-[#0E0314] px-3.5 py-1.5 border border-[#FAD4C8]/15 shadow-inner">
                    <span className="h-2 w-2 rounded-full bg-[#E89382] shadow-[0_0_8px_#E89382]" />
                    <span className="font-tabular text-[10px] tracking-tight text-[#FAD4C8]">
                      {locale === "de" ? activePreview.islandDe : activePreview.islandEn}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={previewMode}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="flex items-center justify-between pb-4 border-b border-[#FAD4C8]/12">
                        <div>
                          <p className="font-tabular text-[10px] uppercase tracking-[0.14em] text-[#CBB2CE]">
                            {locale === "de" ? "Aktive Session" : "Active Session"}
                          </p>
                          <h3 className="font-editorial text-[22px] leading-snug text-[#FFF6F3] mt-0.5">
                            {locale === "de" ? activePreview.titleDe : activePreview.titleEn}
                          </h3>
                        </div>
                        <Sculpted3DIconOrb
                          size={38}
                          variant={previewMode === "hair" ? "hair-wave" : previewMode === "nails" ? "nail-dome" : "droplet"}
                        />
                      </div>

                      <div className="divide-y divide-[#FAD4C8]/10">
                        {activePreview.steps.map((step, idx) => (
                          <div key={step.name} className="flex items-center justify-between gap-3 py-3.5">
                            <div className="min-w-0">
                              <p className="text-[13px] font-medium text-[#FFF6F3] leading-snug">
                                <span className="font-tabular text-[11px] text-[#FAD4C8]/75 mr-2">0{idx + 1}</span>
                                {step.name}
                              </p>
                              <p className="font-tabular text-[11px] text-[#CBB2CE] mt-0.5 pl-6">
                                {step.conc} · {step.dose}
                              </p>
                            </div>
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                                step.done
                                  ? "border-[#FAD4C8] bg-[#E89382] text-[#1C0626]"
                                  : "border-[#FAD4C8]/25 text-[#CBB2CE]/60"
                              }`}
                            >
                              {step.done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-4 pt-3 border-t border-[#FAD4C8]/12 flex items-center gap-2 text-[11px] text-[#B8EAD8]">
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
        <section id="live-import" className="py-14 sm:py-20 border-t border-[#FAD4C8]/10">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">
                {locale === "de" ? "Live-Analyse · 60+ Wirkstoffe" : "Live Extraction · 60+ Actives"}
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08]">
                {locale === "de"
                  ? "TikTok, Reels & INCI sofort prüfen"
                  : "Break down any TikTok, Reel, or INCI list"}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#CBB2CE]">
              {locale === "de"
                ? "Dieselbe deterministische Engine wie in Mirrie auf iOS — direkt im Browser testbar."
                : "The exact deterministic engine running inside Mirrie on iOS, testable right here."}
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
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                      selected
                        ? "bg-[#E89382]/22 border border-[#FAD4C8]/70 text-[#FFF6F3]"
                        : "border border-[#FAD4C8]/18 bg-[#1C0626]/55 text-[#CBB2CE] hover:border-[#FAD4C8]/45 hover:text-[#FFF6F3]"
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
                className="glaze-input flex-1 px-4 py-3 text-sm"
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

            {/* Extraction Output — clean hairline ledger, no nested-box clutter */}
            <div className="mt-8 space-y-6" data-testid="extraction-results">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FAD4C8]/14 pb-5">
                <div>
                  <p className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#FAD4C8]/85">
                    {routine.domain.toUpperCase()} · {routine.steps.length} {locale === "de" ? "Schritte" : "Steps"} · {routine.shelfMatchCount} {locale === "de" ? "im Regal" : "Shelf Matches"}
                  </p>
                  <h3 className="font-editorial text-2xl sm:text-3xl text-[#FFF6F3] mt-1">
                    {routine.title}
                  </h3>
                </div>

                {routine.conflicts.length > 0 && (
                  <SculptedPeachGlazeButton
                    size="sm"
                    onClick={() => setAutoFixed((v) => !v)}
                    data-testid="auto-fix-btn"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>
                      {autoFixed
                        ? locale === "de"
                          ? "Original-Schritte anzeigen"
                          : "View Original Steps"
                        : locale === "de"
                        ? "Konflikt automatisch lösen"
                        : "Auto-Fix Schedule"}
                    </span>
                  </SculptedPeachGlazeButton>
                )}
              </div>

              {/* Conflict & SPF Tonal Strips (left-accented, no heavy nested boxes) */}
              {(routine.conflicts.length > 0 || routine.amSpfAlert) && (
                <div className="space-y-3">
                  {routine.conflicts.map((conflict) => (
                    <div
                      key={conflict.id}
                      className="border-l-2 border-[#F4AE78] bg-[#F4AE78]/[0.07] rounded-r-[14px] px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-2 font-semibold text-[#F4AE78]">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{conflict.title}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#FFF6F3]/90">{conflict.detail}</p>
                      <p className="mt-1.5 text-xs text-[#FAD4C8]">→ {conflict.fixSummary}</p>
                    </div>
                  ))}

                  {routine.amSpfAlert && (
                    <div className="border-l-2 border-[#B8EAD8] bg-[#B8EAD8]/[0.06] rounded-r-[14px] px-4 py-2.5 text-xs text-[#B8EAD8] flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>
                        {locale === "de"
                          ? "Photosensibilisierende Wirkstoffe erkannt — am nächsten Morgen Breitband-SPF 50+ auftragen."
                          : "Photosensitizing actives detected — pair with broad-spectrum SPF 50+ every morning."}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Auto-Fixed 4-Night Schedule OR Original Step Ledger */}
              {autoFixed && routine.resolvedSchedule.length > 0 ? (
                <div
                  className="grid gap-0 divide-y divide-[#FAD4C8]/12 sm:grid-cols-2 lg:grid-cols-4 sm:divide-y-0 sm:divide-x border-t border-b border-[#FAD4C8]/12"
                  data-testid="auto-fixed-schedule"
                >
                  {routine.resolvedSchedule.map((night) => (
                    <div key={night.night} className="py-4 sm:px-4 first:sm:pl-0 last:sm:pr-0 space-y-2">
                      <p className="font-tabular text-[11px] uppercase tracking-[0.12em] text-[#FAD4C8]">
                        {night.label}
                      </p>
                      <p className="text-sm font-medium text-[#FFF6F3] leading-snug">{night.focus}</p>
                      <ul className="space-y-1 text-xs text-[#CBB2CE] pt-1">
                        {night.steps.map((s) => (
                          <li key={s}>· {s}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-x-8 sm:grid-cols-2 divide-y divide-[#FAD4C8]/10 border-t border-[#FAD4C8]/10">
                  {routine.steps.map((step) => (
                    <div key={step.order} className="py-4 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-tabular text-[11px] tracking-[0.12em] text-[#FAD4C8]/85">
                            STEP 0{step.order}
                          </span>
                          <span className="font-tabular text-[11px] text-[#CBB2CE]">
                            {step.timerLabel}
                          </span>
                        </div>
                        <h4 className="mt-1 text-[15px] font-semibold text-[#FFF6F3]">{step.name}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#CBB2CE]">{step.notes}</p>
                      </div>
                      <div className="flex items-center justify-between pt-1 font-tabular text-[11px] text-[#CBB2CE]/80">
                        <span>{step.dosage}{step.concentration ? ` · ${step.concentration}` : ""}</span>
                        {step.shelfMatched && (
                          <span className="text-[#B8EAD8]">
                            ✓ {locale === "de" ? "Im Regal" : "On Shelf"}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-[#CBB2CE]/70">{routine.cosmeticDisclaimer}</p>
            </div>
          </FrostedIridescentCard>
        </section>

        {/* 2-ACTIVE COMPATIBILITY MIXER */}
        <section id="active-mixer" className="py-14 sm:py-20 border-t border-[#FAD4C8]/10">
          <div className="mb-8 space-y-2 max-w-2xl">
            <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">
              {locale === "de" ? "Wirkstoff-Kompatibilität" : "Active Compatibility"}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08]">
              {locale === "de"
                ? "Darf ich diese zwei Wirkstoffe heute kombinieren?"
                : "Can I layer these two actives tonight?"}
            </h2>
          </div>

          <FrostedIridescentCard padding="lg" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="active-a" className="block text-xs font-medium text-[#CBB2CE] mb-2">
                  {locale === "de" ? "Wirkstoff A" : "Active A"}
                </label>
                <select
                  id="active-a"
                  value={activeA}
                  onChange={(e) => setActiveA(e.target.value)}
                  className="glaze-input w-full px-4 py-3 text-sm"
                >
                  {SKINCARE_ACTIVES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {locale === "de" ? a.nameDe : a.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="active-b" className="block text-xs font-medium text-[#CBB2CE] mb-2">
                  {locale === "de" ? "Wirkstoff B" : "Active B"}
                </label>
                <select
                  id="active-b"
                  value={activeB}
                  onChange={(e) => setActiveB(e.target.value)}
                  className="glaze-input w-full px-4 py-3 text-sm"
                >
                  {SKINCARE_ACTIVES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {locale === "de" ? a.nameDe : a.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clean hairline-separated verdict — no nested box inside card */}
            <div className="border-t border-[#FAD4C8]/14 pt-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`font-tabular text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full border ${
                    pairVerdict.severity === "clash"
                      ? "border-[#F4AE78]/50 bg-[#F4AE78]/12 text-[#F4AE78]"
                      : pairVerdict.severity === "caution"
                      ? "border-[#FAD4C8]/45 bg-[#E89382]/14 text-[#FAD4C8]"
                      : "border-[#B8EAD8]/45 bg-[#B8EAD8]/10 text-[#B8EAD8]"
                  }`}
                >
                  {pairVerdict.severity}
                </span>

                <Link
                  href={`/pair/${pairSlug}`}
                  className="font-tabular text-xs text-[#FAD4C8] hover:text-[#FFF6F3] transition-colors inline-flex items-center gap-1"
                >
                  <span>{locale === "de" ? "Vollständigen Layering-Guide öffnen" : "Inspect full layering guide"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <h3 className="font-editorial text-2xl sm:text-3xl text-[#FFF6F3]">
                {locale === "de" ? pairVerdict.titleDe : pairVerdict.titleEn}
              </h3>
              <p className="text-sm leading-relaxed text-[#CBB2CE] max-w-3xl">
                {locale === "de" ? pairVerdict.reasonDe : pairVerdict.reasonEn}
              </p>
              <p className="text-xs text-[#FAD4C8] flex items-center gap-2 pt-1">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>{locale === "de" ? pairVerdict.scheduleFixDe : pairVerdict.scheduleFixEn}</span>
              </p>
            </div>
          </FrostedIridescentCard>
        </section>

        {/* NATIVE iOS CRAFT — ASYMMETRIC EDITORIAL LAYOUT (breaks 3-box SaaS grid monotony) */}
        <section id="ios-craft" className="py-14 sm:py-20 border-t border-[#FAD4C8]/10">
          <div className="mb-10 space-y-2 max-w-2xl">
            <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">
              {locale === "de" ? "Gebaut für iOS 18+" : "Built for iOS 18+"}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl leading-[1.08]">
              {locale === "de"
                ? "Präzise iOS-Handwerkskunst für dein Bad"
                : "Quiet iOS craft on your vanity shelf"}
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Featured Anchor Frame */}
            <FrostedIridescentCard padding="lg" className="lg:col-span-5 space-y-5">
              <div className="flex items-center justify-between">
                <Sculpted3DIconOrb variant="droplet" size={48} />
                <span className="font-tabular text-xs text-[#FAD4C8]/75">01</span>
              </div>
              <div className="space-y-2.5">
                <h3 className="font-editorial text-3xl text-[#FFF6F3]">
                  {locale === "de" ? "1-Tap TikTok Share Sheet" : "1-Tap Share Sheet Import"}
                </h3>
                <p className="text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Tippe in TikTok, Reels oder Shorts auf Teilen → Mirrie. Über die gemeinsame App Group landet jeder Schritt sofort in deinem Routine-Deck."
                    : "Tap Share → Mirrie inside TikTok, Reels, or Shorts. Shared App Group storage lands every extracted step directly inside your iOS routine deck."}
                </p>
              </div>
              <div className="pt-4 border-t border-[#FAD4C8]/12 flex items-center justify-between font-tabular text-[11px] text-[#FAD4C8]">
                <span>TikTok · Reels · Shorts</span>
                <span>→ MirrieCore</span>
              </div>
            </FrostedIridescentCard>

            {/* Open Typographic Hairline Rows */}
            <div className="lg:col-span-7 divide-y divide-[#FAD4C8]/14 border-t border-b border-[#FAD4C8]/14">
              <div className="py-7 flex items-start gap-5">
                <div className="shrink-0 pt-0.5">
                  <Sculpted3DIconOrb variant="timer" size={42} />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#FFF6F3]">
                      {locale === "de" ? "Dynamic Island & Lock Screen Timer" : "Dynamic Island & Lock Screen Timers"}
                    </h3>
                    <span className="font-tabular text-xs text-[#FAD4C8]/75">02</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#CBB2CE]">
                    {locale === "de"
                      ? "Live Activities zählen Retinal-Einziehzeiten (90s), Bond-Masken (4m) und BIAB 10s-Flash / 60s-LED-Cures freihändig herunter."
                      : "Live Activities count down Retinal dry-downs (90s), hair bond masks (4m), and BIAB 10s flash / 60s full LED cures completely hands-free."}
                  </p>
                </div>
              </div>

              <div className="py-7 flex items-start gap-5">
                <div className="shrink-0 pt-0.5">
                  <Sculpted3DIconOrb variant="dropper" size={42} />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-2xl sm:text-3xl text-[#FFF6F3]">
                      {locale === "de" ? "Vanity Shelf & PAO-Verfallsringe" : "Vanity Shelf & PAO Expiry Rings"}
                    </h3>
                    <span className="font-tabular text-xs text-[#FAD4C8]/75">03</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#CBB2CE]">
                    {locale === "de"
                      ? "Verfolge 6M/12M Period-After-Opening Ringe und gleiche neue Video-Routinen mit Produkten ab, die bereits bei dir stehen."
                      : "Track 6M and 12M Period-After-Opening rings and automatically match viral videos against bottles you already own—rescuing €120–€350 every year."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EDITORIAL FAQ + CLOSING CTA */}
        <section id="faq" className="py-14 sm:py-20 border-t border-[#FAD4C8]/10 space-y-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-2">
              <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">FAQ</p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#FFF6F3]">
                {locale === "de" ? "Häufige Fragen" : "Common Questions"}
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#FAD4C8]/12 border-t border-b border-[#FAD4C8]/12">
              <div className="py-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-[#FAD4C8]">
                  {locale === "de"
                    ? "Wie aktiviert mein Web-Abo die iOS-App?"
                    : "How does my Web subscription activate the iOS app?"}
                </h3>
                <p className="text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Direkt nach dem Checkout erhältst du einen 1-Tap Universal Link und einen 6-stelligen Kopplungscode (z. B. M7K-9P2), der über RevenueCat sofort Pro aktiviert."
                    : "Immediately after checkout you receive a 1-tap Universal Link plus a 6-character pairing code (e.g. M7K-9P2) synced to RevenueCat for instant Pro access."}
                </p>
              </div>
              <div className="py-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-[#FAD4C8]">
                  {locale === "de"
                    ? "Kann ich mein Abo jederzeit online kündigen?"
                    : "Can I cancel online in 2 clicks?"}
                </h3>
                <p className="text-sm leading-relaxed text-[#CBB2CE]">
                  {locale === "de"
                    ? "Ja. Über unseren gesetzlichen § 312k BGB Kündigungs-Flow unter /cancel kannst du dein Abo jederzeit in zwei Klicks beenden."
                    : "Yes. Our § 312k BGB cancellation flow at /cancel lets you look up and cancel any web subscription in two clicks."}
                </p>
              </div>
            </div>
          </div>

          <FrostedIridescentCard
            padding="lg"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#FFF6F3]">
                {locale === "de"
                  ? "Bereit für deinen konfliktfreien 4-Nächte-Zyklus?"
                  : "Ready for a calmer, conflict-free 4-night cycle?"}
              </h2>
              <p className="text-sm text-[#CBB2CE]">
                {locale === "de"
                  ? "Dauert 45 Sekunden — abgestimmt auf deine vorhandenen Produkte."
                  : "Takes 45 seconds — calibrated around the bottles already on your shelf."}
              </p>
            </div>
            <SculptedPeachGlazeButton href="/start" size="lg" className="shrink-0">
              {locale === "de" ? "Routine bauen →" : "Build My Routine →"}
            </SculptedPeachGlazeButton>
          </FrostedIridescentCard>
        </section>
      </main>

      <Footer />
    </div>
  );
}
