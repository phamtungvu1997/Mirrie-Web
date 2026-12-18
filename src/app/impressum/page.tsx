import React from "react";
import type { Metadata } from "next";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { LoviCard } from "@/components/lovi/LoviCard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Impressum · ${BRAND_NAME}`,
};

export default function ImpressumPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <MorningAuraCanvas warmth={0.5} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#18181D]">Impressum</h1>
          <p className="text-sm text-[#6E6E7C]">Rechtliche Angaben für {BRAND_NAME}</p>
        </div>

        <LoviCard padding="lg" className="divide-y divide-[#18181D]/[0.07] text-sm leading-relaxed text-[#6E6E7C]">
          <section className="pb-5 space-y-1">
            <h2 className="text-base font-semibold text-[#18181D]">Angaben gemäß § 5 DDG</h2>
            <p>Surface Studio GmbH (in Gründung)</p>
            <p>Vertreten durch: Vu Pham</p>
            <p>Torstraße 112</p>
            <p>10119 Berlin, Germany</p>
          </section>

          <section className="py-5 space-y-1">
            <h2 className="text-base font-semibold text-[#18181D]">Kontakt</h2>
            <p>E-Mail: legal@mirrie.app</p>
          </section>

          <section className="py-5 space-y-1">
            <h2 className="text-base font-semibold text-[#18181D]">Register &amp; Umsatzsteuer</h2>
            <p>Amtsgericht Charlottenburg (Berlin)</p>
            <p>USt-IdNr. gemäß § 27a UStG: DE364918204</p>
          </section>

          <section className="pt-5 space-y-1">
            <h2 className="text-base font-semibold text-[#18181D]">Kosmetischer Hinweis</h2>
            <p>
              Mirrie bietet ausschließlich kosmetische Routinenplanung und Formulierungs-Layering-Hinweise an und ersetzt keine ärztliche oder dermatologische Beratung.
            </p>
          </section>
        </LoviCard>
      </main>

      <Footer />
    </div>
  );
}
