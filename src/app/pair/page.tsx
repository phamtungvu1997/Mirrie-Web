import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getAllPairSlugs, getPairDataBySlug } from "@/lib/pairings-catalog";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Skincare Active Layering Hub · ${BRAND_NAME}`,
  description:
    "Explore 30+ cosmetic ingredient pairing guides: Retinol & Glycolic Acid, Vitamin C & Copper Peptides, Benzoyl Peroxide & Tretinoin, and Salicylic Acid & Niacinamide.",
};

export default function PairHubPage() {
  const items = getAllPairSlugs()
    .map((slug) => getPairDataBySlug(slug))
    .filter((d): d is NonNullable<typeof d> => d !== null);

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.5} />
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="font-tabular text-xs uppercase tracking-[0.18em] text-[#FAD4C8]">
            60+ Active Graph · Cosmetic Layering Directory
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.05]">
            Can You Layer These Actives Tonight?
          </h1>
          <p className="text-sm sm:text-base text-[#CBB2CE] leading-relaxed">
            Deterministic cosmetic formulation guidance synchronized 1:1 with MirrieCore on iOS. Select any active pair to inspect pH windows, wait timers, and 4-night skin-cycle placement.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const badgeStyle =
              item.interaction.severity === "clash"
                ? "border-[#F4AE78]/50 bg-[#F4AE78]/14 text-[#F4AE78]"
                : item.interaction.severity === "caution"
                ? "border-[#FAD4C8]/45 bg-[#E89382]/16 text-[#FAD4C8]"
                : "border-[#B8EAD8]/45 bg-[#B8EAD8]/12 text-[#B8EAD8]";

            return (
              <Link key={item.slug} href={`/pair/${item.slug}`} className="group block">
                <FrostedIridescentCard
                  padding="md"
                  className="h-full flex flex-col justify-between gap-3 transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <div className="space-y-2">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 font-tabular text-[11px] uppercase tracking-wider ${badgeStyle}`}>
                      {item.interaction.severity}
                    </span>
                    <h2 className="font-editorial text-2xl text-[#FFF6F3]">
                      {item.activeA.nameEn} + {item.activeB.nameEn}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#CBB2CE] line-clamp-3">
                      {item.answerFirstVerdictEn}
                    </p>
                  </div>
                  <span className="font-tabular text-xs text-[#FAD4C8] group-hover:underline">
                    View EAV Layering Table →
                  </span>
                </FrostedIridescentCard>
              </Link>
            );
          })}
        </div>

        <FrostedIridescentCard padding="lg" className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-3xl text-[#FFF6F3]">Want Mirrie to check your whole vanity shelf?</h2>
            <p className="text-sm text-[#CBB2CE] mt-1">Take our 45-second routine quiz and get a conflict-free 4-night schedule.</p>
          </div>
          <SculptedPeachGlazeButton href="/start">Build My Routine →</SculptedPeachGlazeButton>
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
