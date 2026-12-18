import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ShieldCheck, AlertTriangle } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  getAllPairSlugs,
  getPairDataBySlug,
  buildPairJsonLd,
} from "@/lib/pairings-catalog";
import { BRAND_NAME } from "@/config/brand";
import { COSMETIC_DISCLAIMER_EN } from "@/lib/routine-and-ingredient-engine";

export function generateStaticParams() {
  return getAllPairSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getPairDataBySlug(slug);
  if (!data) return { title: "Active Pairing Not Found" };

  return {
    title: `Can You Layer ${data.activeA.nameEn} and ${data.activeB.nameEn}? · ${BRAND_NAME}`,
    description: data.answerFirstVerdictEn,
  };
}

export default async function PairDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getPairDataBySlug(slug);
  if (!data) notFound();

  const jsonLdBlocks = buildPairJsonLd(data);
  const { activeA, activeB, interaction } = data;

  const isClash = interaction.severity === "clash";
  const isCaution = interaction.severity === "caution";

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={isClash ? 0.35 : 0.65} />
      <Navbar />

      {jsonLdBlocks.map((schemaObj, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
        />
      ))}

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 space-y-10">
        <Link
          href="/pair"
          className="inline-flex items-center gap-1.5 text-xs text-[#CBB2CE] hover:text-[#FAD4C8] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Active Pairings</span>
        </Link>

        {/* Verdict Card — single frosted frame, hairline divider, zero nested box */}
        <FrostedIridescentCard padding="lg" className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-tabular text-xs font-semibold uppercase tracking-wider ${
                isClash
                  ? "border-[#F4AE78]/55 bg-[#F4AE78]/14 text-[#F4AE78]"
                  : isCaution
                  ? "border-[#FAD4C8]/45 bg-[#E89382]/14 text-[#FAD4C8]"
                  : "border-[#B8EAD8]/50 bg-[#B8EAD8]/12 text-[#B8EAD8]"
              }`}
            >
              {isClash ? <AlertTriangle className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              <span>{interaction.severity}</span>
            </span>
            <span className="font-tabular text-xs text-[#CBB2CE]">
              {activeA.typicalConcentration} · {activeB.typicalConcentration}
            </span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.06]">
            {activeA.nameEn} + {activeB.nameEn}
          </h1>

          <div className="border-t border-[#FAD4C8]/14 pt-5 space-y-1.5">
            <p className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#FAD4C8]/85">
              Cosmetic Verdict
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[#FFF6F3]">
              {data.answerFirstVerdictEn}
            </p>
          </div>
        </FrostedIridescentCard>

        {/* Machine-Readable Layering Specification Table */}
        <FrostedIridescentCard padding="lg" className="space-y-5">
          <div className="space-y-1">
            <p className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#FAD4C8]/85">
              Formulation &amp; Timing
            </p>
            <h2 className="font-editorial text-3xl text-[#FFF6F3]">
              Layering Specification
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="hidden sm:table-header-group">
                <tr className="border-b border-[#FAD4C8]/18 font-tabular text-[11px] uppercase tracking-[0.14em] text-[#CBB2CE]">
                  <th className="py-3 pr-4 font-medium">Attribute</th>
                  <th className="py-3 font-medium">Cosmetic Layering Guidance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAD4C8]/10">
                {data.eavRows.map((row) => (
                  <tr key={row.attributeEn} className="block sm:table-row py-3.5 sm:py-0">
                    <td className="block sm:table-cell sm:py-3.5 sm:pr-6 sm:w-[38%] font-medium text-[#FAD4C8] align-top">
                      {row.attributeEn}
                    </td>
                    <td className="block sm:table-cell pt-1 sm:py-3.5 text-[#FFF6F3]/90 leading-relaxed">
                      {row.valueEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#CBB2CE]/75 pt-1">{COSMETIC_DISCLAIMER_EN}</p>
        </FrostedIridescentCard>

        {/* Inline Non-Overlapping Action Bar launching /start pre-loaded with these two actives */}
        <FrostedIridescentCard
          padding="md"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#FFF6F3]">
              Auto-schedule <span className="text-[#FAD4C8]">{activeA.nameEn}</span> &amp; <span className="text-[#FAD4C8]">{activeB.nameEn}</span>
            </p>
            <p className="text-xs text-[#CBB2CE]">
              Pre-load both actives into your personalized 4-night skin-cycling calendar.
            </p>
          </div>
          <SculptedPeachGlazeButton
            href={`/start?actives=${encodeURIComponent(`${activeA.id},${activeB.id}`)}`}
            size="md"
            className="shrink-0"
          >
            <span>Build Cycle</span>
            <ArrowRight className="h-4 w-4" />
          </SculptedPeachGlazeButton>
        </FrostedIridescentCard>

        {/* Open Editorial FAQ — zero nested boxes */}
        <section className="space-y-5 pt-2">
          <h2 className="font-editorial text-3xl text-[#FFF6F3]">Frequently Asked Questions</h2>
          <div className="divide-y divide-[#FAD4C8]/12 border-t border-b border-[#FAD4C8]/12">
            {data.faqs.map((faq) => (
              <div key={faq.qEn} className="py-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-[#FAD4C8]">{faq.qEn}</h3>
                <p className="text-sm leading-relaxed text-[#CBB2CE]">{faq.aEn}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
