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
    <div className="relative min-h-screen flex flex-col pb-24">
      <VelvetStudioShaderCanvas keyLightWarmth={isClash ? 0.35 : 0.65} />
      <Navbar />

      {jsonLdBlocks.map((schemaObj, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaObj) }}
        />
      ))}

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 space-y-7">
        <Link
          href="/pair"
          className="inline-flex items-center gap-1.5 text-xs text-[#CBB2CE] hover:text-[#FAD4C8] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Active Pairings</span>
        </Link>

        {/* Answer-First Verdict Card */}
        <FrostedIridescentCard padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-tabular text-xs font-semibold uppercase tracking-wider ${
                isClash
                  ? "border-[#F4AE78]/60 bg-[#F4AE78]/16 text-[#F4AE78]"
                  : isCaution
                  ? "border-[#FAD4C8]/50 bg-[#E89382]/18 text-[#FAD4C8]"
                  : "border-[#B8EAD8]/55 bg-[#B8EAD8]/14 text-[#B8EAD8]"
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

          <div className="rounded-2xl border border-[#FAD4C8]/25 bg-[#1C0626]/72 p-4 sm:p-5">
            <p className="font-tabular text-[11px] uppercase tracking-[0.16em] text-[#FAD4C8] mb-1.5">
              Answer-First Cosmetic Verdict
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[#FFF6F3]">
              {data.answerFirstVerdictEn}
            </p>
          </div>
        </FrostedIridescentCard>

        {/* Machine-Readable EAV Layering Table */}
        <FrostedIridescentCard padding="lg" className="space-y-4">
          <div>
            <p className="font-tabular text-xs uppercase tracking-[0.16em] text-[#FAD4C8]">
              Structured Formulation Specification
            </p>
            <h2 className="font-editorial text-3xl text-[#FFF6F3] mt-1">
              Entity–Attribute–Value Layering Table
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#FAD4C8]/20 text-xs uppercase tracking-wider text-[#FAD4C8] font-tabular">
                  <th className="py-3 pr-4">Attribute</th>
                  <th className="py-3">Cosmetic Layering Guidance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAD4C8]/12">
                {data.eavRows.map((row) => (
                  <tr key={row.attributeEn}>
                    <td className="py-3.5 pr-4 font-medium text-[#FAD4C8] align-top whitespace-nowrap">
                      {row.attributeEn}
                    </td>
                    <td className="py-3.5 text-[#FFF6F3]/90 leading-relaxed">
                      {row.valueEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#CBB2CE]/80">{COSMETIC_DISCLAIMER_EN}</p>
        </FrostedIridescentCard>

        {/* FAQ Section */}
        <FrostedIridescentCard padding="lg" className="space-y-4">
          <h2 className="font-editorial text-3xl text-[#FFF6F3]">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {data.faqs.map((faq) => (
              <div key={faq.qEn} className="rounded-2xl border border-[#FAD4C8]/16 bg-[#1C0626]/65 p-4">
                <h3 className="text-sm font-semibold text-[#FAD4C8]">{faq.qEn}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CBB2CE]">{faq.aEn}</p>
              </div>
            ))}
          </div>
        </FrostedIridescentCard>
      </main>

      {/* Sticky Bottom CTA launching /start pre-loaded with these two actives */}
      <div className="fixed bottom-4 inset-x-0 z-30 px-4">
        <div className="mx-auto max-w-2xl rounded-full border border-[#FAD4C8]/35 bg-[#23092F]/90 px-4 py-2.5 backdrop-blur-xl shadow-[0_14px_40px_rgba(11,1,16,0.75)] flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm text-[#FFF6F3] truncate pl-2">
            Auto-schedule <strong>{activeA.nameEn}</strong> &amp; <strong>{activeB.nameEn}</strong>
          </span>
          <SculptedPeachGlazeButton
            href={`/start?actives=${encodeURIComponent(`${activeA.id},${activeB.id}`)}`}
            size="sm"
          >
            <span>Build Cycle</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </SculptedPeachGlazeButton>
        </div>
      </div>

      <Footer />
    </div>
  );
}
