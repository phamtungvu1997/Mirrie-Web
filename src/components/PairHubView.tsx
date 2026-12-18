"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { LoviCard } from "@/components/lovi/LoviCard";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import type { PairPageData } from "@/lib/pairings-catalog";
import { useI18n } from "@/lib/i18n";

export function PairHubView({ items }: { items: PairPageData[] }) {
  const { locale } = useI18n();
  const de = locale === "de";

  const groups = [
    {
      key: "clash",
      heading: de ? "Auf verschiedene Abende verteilen" : "Separate into different nights",
      subtitle: de
        ? "Starke Reizung oder pH-Konflikt, wenn beides in einer Sitzung aufgetragen wird"
        : "High irritation or pH clash when stacked in one session",
      badgeClass: "bg-[#FFF0EE] text-[#D96052]",
      badgeText: de ? "Trennen" : "Separate",
      rows: items.filter((i) => i.interaction.severity === "clash"),
    },
    {
      key: "caution",
      heading: de ? "Mit festem Abstand auftragen" : "Layer with structured spacing",
      subtitle: de
        ? "Funktioniert sauber mit AM/PM-Trennung oder Einziehpause"
        : "Works cleanly with an AM/PM split or dry-down pause",
      badgeClass: "bg-[#FBF2E0] text-[#9A6218]",
      badgeText: de ? "Abstand" : "Space out",
      rows: items.filter((i) => i.interaction.severity === "caution"),
    },
    {
      key: "synergy",
      heading: de ? "Barrierefreundliche Paare" : "Barrier-friendly pairings",
      subtitle: de
        ? "Ruhige Kombinationen, die sich in einer Routine ergänzen"
        : "Calm combinations that support each other in one routine",
      badgeClass: "bg-[#ECF9F1] text-[#3FA66C]",
      badgeText: de ? "Ruhige Kombination" : "Calm match",
      rows: items.filter((i) => i.interaction.severity === "synergy"),
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col">
      <MorningAuraCanvas warmth={0.62} />
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 space-y-14">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.08] text-[#18181D]">
            {de ? "Kannst du diese Wirkstoffe heute Abend kombinieren?" : "Can you layer these actives tonight?"}
          </h1>
          <p className="text-sm sm:text-base text-[#6E6E7C] leading-relaxed">
            {de
              ? "Kosmetische Formulierungshinweise, abgestimmt mit Mirrie auf dem iPhone. Wähle ein Paar, um pH-Fenster, Wartezeiten und die Einordnung im 4-Nächte-Zyklus zu prüfen."
              : "Cosmetic formulation guidance synchronized with Mirrie on iPhone. Choose any pair to check pH windows, wait times, and 4-night skin-cycle placement."}
          </p>
        </div>

        <div className="space-y-12">
          {groups.map((group) => (
            <section key={group.key} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2">
                <div>
                  <h2 className="font-editorial text-2xl sm:text-3xl text-[#18181D]">
                    {group.heading}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6E6E7C] mt-1">{group.subtitle}</p>
                </div>
                <span className="font-tabular text-xs font-medium text-[#8D8D9B]">
                  {group.rows.length} {de ? "Ratgeber" : "guides"}
                </span>
              </div>

              <LoviCard padding="md">
                <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3 divide-y divide-[#18181D]/[0.06]">
                  {group.rows.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/pair/${item.slug}`}
                      className="group py-4 flex flex-col justify-between gap-2 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-[#18181D] group-hover:text-[#5965E8] transition-colors">
                          {de ? item.activeA.nameDe : item.activeA.nameEn} + {de ? item.activeB.nameDe : item.activeB.nameEn}
                        </span>
                        <span
                          className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${group.badgeClass}`}
                        >
                          {group.badgeText}
                        </span>
                      </div>
                      <p className="text-xs text-[#6E6E7C] leading-relaxed">
                        {de ? item.interaction.reasonDe : item.interaction.reasonEn}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5965E8]">
                        <span>{de ? "Ratgeber lesen" : "Read guide"}</span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </LoviCard>
            </section>
          ))}
        </div>

        <LoviCard
          padding="lg"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="space-y-1 max-w-xl">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#18181D]">
              {de ? "Soll Mirrie dein Regal automatisch einplanen?" : "Want Mirrie to schedule your shelf automatically?"}
            </h2>
            <p className="text-sm text-[#6E6E7C]">
              {de
                ? "Mach den 45-Sekunden-Routinen-Quiz und ordne deine aktuellen Produkte in einen ruhigen 4-Nächte-Zyklus."
                : "Take the 45-second routine quiz to organize your current bottles into a calm 4-night cycle."}
            </p>
          </div>
          <LoviPrimaryButton href="/start" size="md" className="shrink-0">
            <span>{de ? "Meine Routine erstellen" : "Build My Routine"}</span>
            <ArrowRight className="h-4 w-4" />
          </LoviPrimaryButton>
        </LoviCard>
      </main>

      <Footer />
    </div>
  );
}
