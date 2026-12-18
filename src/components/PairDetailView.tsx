"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import type { PairPageData } from "@/lib/pairings-catalog";
import { useI18n } from "@/lib/i18n";
import {
  COSMETIC_DISCLAIMER_DE,
  COSMETIC_DISCLAIMER_EN,
} from "@/lib/routine-and-ingredient-engine";

export function PairDetailView({
  data,
  jsonLdBlocks,
}: {
  data: PairPageData;
  jsonLdBlocks: object[];
}) {
  const { locale } = useI18n();
  const de = locale === "de";
  const { activeA, activeB, interaction } = data;

  const isClash = interaction.severity === "clash";
  const isCaution = interaction.severity === "caution";
  const nameA = de ? activeA.nameDe : activeA.nameEn;
  const nameB = de ? activeB.nameDe : activeB.nameEn;

  return (
    <div className="relative min-h-screen flex flex-col">
      <MorningAuraCanvas warmth={isClash ? 0.45 : 0.72} />
      <Navbar />

      {jsonLdBlocks.map((schemaObj, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
        />
      ))}

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 space-y-8">
        <Link
          href="/pair"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E7C] hover:text-[#18181D] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{de ? "Alle Wirkstoff-Paare" : "All Active Pairings"}</span>
        </Link>

        {/* Answer-First Verdict Card */}
        <LoviCard padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-tabular text-xs font-semibold ${
                isClash
                  ? "bg-[#FFF0EE] text-[#D96052]"
                  : isCaution
                  ? "bg-[#FBF2E0] text-[#9A6218]"
                  : "bg-[#ECF9F1] text-[#3FA66C]"
              }`}
            >
              {isClash ? <AlertTriangle className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              <span>
                {isClash
                  ? de ? "Getrennte Abende" : "Separate nights"
                  : isCaution
                  ? de ? "Mit Abstand" : "Space out"
                  : de ? "Ruhige Kombination" : "Calm match"}
              </span>
            </span>
            <span className="font-tabular text-xs text-[#6E6E7C]">
              {activeA.typicalConcentration} · {activeB.typicalConcentration}
            </span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.08] text-[#18181D]">
            {nameA} + {nameB}
          </h1>

          <div className="border-t border-[#18181D]/[0.07] pt-5 space-y-1.5">
            <p className="text-xs font-semibold text-[#5965E8]">{de ? "Kurzurteil" : "Quick Verdict"}</p>
            <p className="text-sm sm:text-base leading-relaxed text-[#18181D]">
              {de ? data.answerFirstVerdictDe : data.answerFirstVerdictEn}
            </p>
          </div>
        </LoviCard>

        {/* Machine-Readable Layering Specification Table */}
        <LoviCard padding="lg" className="space-y-5">
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#18181D]">
            {de ? "Layering-Spezifikation" : "Layering specification"}
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="hidden sm:table-header-group">
                <tr className="border-b border-[#18181D]/[0.08] text-xs font-medium text-[#6E6E7C]">
                  <th className="py-3 pr-4 font-medium">{de ? "Merkmal" : "Attribute"}</th>
                  <th className="py-3 font-medium">{de ? "Kosmetische Layering-Hinweise" : "Cosmetic layering guidance"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#18181D]/[0.07]">
                {data.eavRows.map((row) => (
                  <tr key={row.attributeEn} className="block sm:table-row py-3.5 sm:py-0">
                    <td className="block sm:table-cell sm:py-3.5 sm:pr-6 sm:w-[38%] font-semibold text-[#18181D] align-top">
                      {de ? row.attributeDe : row.attributeEn}
                    </td>
                    <td className="block sm:table-cell pt-1 sm:py-3.5 text-[#6E6E7C] leading-relaxed">
                      {de ? row.valueDe : row.valueEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#8D8D9B] pt-1">{de ? COSMETIC_DISCLAIMER_DE : COSMETIC_DISCLAIMER_EN}</p>
        </LoviCard>

        {/* Inline Action Bar (Zero Floating Overlap) */}
        <LoviCard
          padding="md"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#18181D]">
              {de ? `${nameA} & ${nameB} automatisch einplanen` : `Schedule ${nameA} & ${nameB} automatically`}
            </p>
            <p className="text-xs text-[#6E6E7C]">
              {de
                ? "Beide Wirkstoffe direkt in deinen persönlichen 4-Nächte-Routinenkalender übernehmen."
                : "Pre-load both actives into your personalized 4-night routine calendar."}
            </p>
          </div>
          <LoviPrimaryButton
            href={`/start?actives=${encodeURIComponent(`${activeA.id},${activeB.id}`)}`}
            size="md"
            className="shrink-0"
          >
            <span>{de ? "Zyklus erstellen" : "Build Cycle"}</span>
            <ArrowRight className="h-4 w-4" />
          </LoviPrimaryButton>
        </LoviCard>

        {/* Calm Editorial FAQ */}
        <section className="space-y-4 pt-2">
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#18181D]">
            {de ? "Häufige Fragen" : "Frequently asked questions"}
          </h2>
          <div className="divide-y divide-[#18181D]/[0.08] border-t border-b border-[#18181D]/[0.08]">
            {data.faqs.map((faq) => (
              <div key={faq.qEn} className="py-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-[#18181D]">{de ? faq.qDe : faq.qEn}</h3>
                <p className="text-sm leading-relaxed text-[#6E6E7C]">{de ? faq.aDe : faq.aEn}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
