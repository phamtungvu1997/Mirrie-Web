import React from "react";
import type { Metadata } from "next";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Impressum · ${BRAND_NAME}`,
};

export default function ImpressumPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.35} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 space-y-6">
        <div className="space-y-2">
          <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">
            Rechtliche Angaben
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl">Impressum</h1>
        </div>

        <FrostedIridescentCard padding="lg" className="divide-y divide-[#FAD4C8]/12 text-sm leading-relaxed text-[#C9B8B3]">
          <section className="pb-5 space-y-1">
            <h2 className="text-base font-semibold text-[#FAD4C8]">Angaben gemäß § 5 DDG</h2>
            <p>Surface Studio GmbH (in Gründung)</p>
            <p>Vertreten durch: Vu Pham</p>
            <p>Torstraße 112</p>
            <p>10119 Berlin, Germany</p>
          </section>

          <section className="py-5 space-y-1">
            <h2 className="text-base font-semibold text-[#FAD4C8]">Kontakt</h2>
            <p>E-Mail: legal@mirrie.app</p>
          </section>

          <section className="py-5 space-y-1">
            <h2 className="text-base font-semibold text-[#FAD4C8]">Register &amp; Umsatzsteuer</h2>
            <p>Amtsgericht Charlottenburg (Berlin)</p>
            <p>USt-IdNr. gemäß § 27a UStG: DE364918204</p>
          </section>

          <section className="pt-5 space-y-1">
            <h2 className="text-base font-semibold text-[#FAD4C8]">Kosmetischer Hinweis</h2>
            <p>
              Mirrie bietet ausschließlich kosmetische Routinenplanung und Formulierungs-Layering-Hinweise an und ersetzt keine ärztliche oder dermatologische Beratung.
            </p>
          </section>
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
