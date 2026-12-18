import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getAllPairSlugs, getPairDataBySlug } from "@/lib/pairings-catalog";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Skincare Active Layering Index · ${BRAND_NAME}`,
  description:
    "Explore 30+ cosmetic ingredient pairing guides: Retinol & Glycolic Acid, Vitamin C & Copper Peptides, Benzoyl Peroxide & Tretinoin, and Salicylic Acid & Niacinamide.",
};

export default function PairHubPage() {
  const items = getAllPairSlugs()
    .map((slug) => getPairDataBySlug(slug))
    .filter((d): d is NonNullable<typeof d> => d !== null);

  const groups = [
    {
      key: "clash",
      heading: "Avoid Stacking in One Session",
      eyebrow: "Clash · Separate Nights or Windows",
      accent: "text-[#F4AE78] border-[#F4AE78]/45 bg-[#F4AE78]/10",
      rows: items.filter((i) => i.interaction.severity === "clash"),
    },
    {
      key: "caution",
      heading: "Layer With Structured Timing",
      eyebrow: "Caution · AM/PM Split or Dry-Down",
      accent: "text-[#FAD4C8] border-[#FAD4C8]/40 bg-[#E89382]/12",
      rows: items.filter((i) => i.interaction.severity === "caution"),
    },
    {
      key: "synergy",
      heading: "Barrier-Friendly Pairings",
      eyebrow: "Synergy · Compatible Layering",
      accent: "text-[#B8EAD8] border-[#B8EAD8]/40 bg-[#B8EAD8]/10",
      rows: items.filter((i) => i.interaction.severity === "synergy"),
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.5} />
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6 space-y-14">
        <div className="max-w-2xl space-y-3">
          <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">
            60+ Active Graph · Cosmetic Layering Directory
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl leading-[1.06]">
            Can You Layer These Actives Tonight?
          </h1>
          <p className="text-sm sm:text-base text-[#CBB2CE] leading-relaxed">
            Deterministic cosmetic formulation guidance synchronized 1:1 with MirrieCore on iOS. Select any pair to inspect pH windows, dry-down timers, and 4-night skin-cycle placement.
          </p>
        </div>

        <div className="space-y-14">
          {groups.map((group) => (
            <section key={group.key} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#FAD4C8]/14 pb-4">
                <div>
                  <p className="font-tabular text-[11px] uppercase tracking-[0.14em] text-[#CBB2CE]">
                    {group.eyebrow}
                  </p>
                  <h2 className="font-editorial text-3xl text-[#FFF6F3] mt-1">
                    {group.heading}
                  </h2>
                </div>
                <span className="font-tabular text-xs text-[#FAD4C8]/80">
                  {group.rows.length} guides
                </span>
              </div>

              <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3 divide-y divide-[#FAD4C8]/10">
                {group.rows.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/pair/${item.slug}`}
                    className="group py-5 flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 font-tabular text-[10px] uppercase tracking-wider ${group.accent}`}>
                          {item.interaction.severity}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#FAD4C8]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#FAD4C8]" />
                      </div>
                      <h3 className="font-editorial text-[22px] leading-snug text-[#FFF6F3] group-hover:text-[#FAD4C8] transition-colors">
                        {item.activeA.nameEn} + {item.activeB.nameEn}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#CBB2CE] line-clamp-2">
                        {item.answerFirstVerdictEn}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        <FrostedIridescentCard padding="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-editorial text-3xl text-[#FFF6F3]">
              Want Mirrie to check your whole vanity shelf?
            </h2>
            <p className="text-sm text-[#CBB2CE]">
              Take the 45-second routine quiz and get a conflict-free 4-night schedule built around your bottles.
            </p>
          </div>
          <SculptedPeachGlazeButton href="/start" size="lg" className="shrink-0">
            Build My Routine →
          </SculptedPeachGlazeButton>
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
