import React from "react";
import type { Metadata } from "next";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME, LEGAL_ENTITY } from "@/config/brand";

export const metadata: Metadata = {
  title: `Impressum · ${BRAND_NAME}`,
};

export default function ImpressumPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.35} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="font-editorial text-4xl sm:text-5xl">Impressum</h1>

        <FrostedIridescentCard padding="lg" className="space-y-4 text-sm leading-relaxed text-[#CBB2CE]">
          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">Angaben gemäß § 5 DDG</h2>
            <p className="mt-1 text-[#FFF6F3]">
              {LEGAL_ENTITY.company}
              <br />
              Vertreten durch: {LEGAL_ENTITY.representative}
              <br />
              {LEGAL_ENTITY.street}
              <br />
              {LEGAL_ENTITY.city}, {LEGAL_ENTITY.country}
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">Kontakt</h2>
            <p className="mt-1">E-Mail: {LEGAL_ENTITY.email}</p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">Register &amp; Umsatzsteuer</h2>
            <p className="mt-1">
              {LEGAL_ENTITY.registerNote}
              <br />
              {LEGAL_ENTITY.vatNote}
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">Kosmetischer Hinweis</h2>
            <p className="mt-1">
              {BRAND_NAME} bietet ausschließlich kosmetische Routinenplanung und Formulierungs-Layering-Hinweise an und ersetzt keine ärztliche oder dermatologische Beratung.
            </p>
          </div>
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
