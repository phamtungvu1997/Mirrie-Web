import React from "react";
import type { Metadata } from "next";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME, LEGAL_ENTITY } from "@/config/brand";

export const metadata: Metadata = {
  title: `Datenschutz · ${BRAND_NAME}`,
};

export default function DatenschutzPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.35} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 space-y-6">
        <h1 className="font-editorial text-4xl sm:text-5xl">Datenschutzerklärung</h1>

        <FrostedIridescentCard padding="lg" className="space-y-4 text-sm leading-relaxed text-[#CBB2CE]">
          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">1. Verantwortlicher (Art. 4 Abs. 7 DSGVO)</h2>
            <p className="mt-1">
              {LEGAL_ENTITY.company}, {LEGAL_ENTITY.street}, {LEGAL_ENTITY.city}, {LEGAL_ENTITY.country} · Kontakt: {LEGAL_ENTITY.email}
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">2. Verarbeitung von Quiz- &amp; Routinedaten</h2>
            <p className="mt-1">
              Deine Angaben aus dem Routine-Quiz (Domains, Kosmetik-Wirkstoffe, Regal-Umfang) sowie extrahierte Videolinks werden ausschließlich zur Berechnung deines persönlichen {BRAND_NAME}-Zeitplans und zur Freischaltung der iOS-App (App Group <code className="font-tabular text-[#FAD4C8]">group.studio.surface.mirrie</code>) gemäß Art. 6 Abs. 1 lit. b DSGVO verarbeitet.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">3. Zahlungsabwicklung &amp; iOS-Synchronisation</h2>
            <p className="mt-1">
              Web-Abonnements werden über Stripe verarbeitet und mittels anonymer App-User-ID (<code className="font-tabular text-[#FAD4C8]">mir_rc_...</code>) sowie eines 6-stelligen Kopplungscodes mit RevenueCat synchronisiert.
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[#FAD4C8]">4. Deine Rechte &amp; 2-Klick-Kündigung</h2>
            <p className="mt-1">
              Du hast jederzeit das Recht auf Auskunft, Berichtigung, Löschung und Datenübertragbarkeit gemäß Art. 15–20 DSGVO sowie auf sofortige Online-Kündigung gemäß § 312k BGB unter <code className="font-tabular text-[#FAD4C8]">/cancel</code>.
            </p>
          </div>
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
