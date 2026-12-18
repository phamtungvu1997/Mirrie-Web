import React from "react";
import type { Metadata } from "next";
import { VelvetStudioShaderCanvas } from "@/components/peach-glaze/VelvetStudioShaderCanvas";
import { FrostedIridescentCard } from "@/components/peach-glaze/FrostedIridescentCard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Datenschutzerklärung · ${BRAND_NAME}`,
};

export default function DatenschutzPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <VelvetStudioShaderCanvas keyLightWarmth={0.35} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 space-y-6">
        <div className="space-y-2">
          <p className="font-tabular text-xs uppercase tracking-[0.14em] text-[#FAD4C8]/85">
            DSGVO · Datenschutz
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl">Datenschutzerklärung</h1>
        </div>

        <FrostedIridescentCard padding="lg" className="divide-y divide-[#FAD4C8]/12 text-sm leading-relaxed text-[#CBB2CE]">
          <section className="pb-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#FAD4C8]">1. Verantwortlicher (Art. 4 Abs. 7 DSGVO)</h2>
            <p>Surface Studio GmbH (in Gründung), Torstraße 112, 10119 Berlin, Germany · Kontakt: legal@mirrie.app</p>
          </section>

          <section className="py-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#FAD4C8]">2. Verarbeitung von Quiz- &amp; Routinedaten</h2>
            <p>
              Deine Angaben aus dem Routine-Quiz (Domains, Kosmetik-Wirkstoffe, Regal-Umfang) sowie extrahierte Videolinks werden ausschließlich zur Berechnung deines persönlichen Mirrie-Zeitplans und zur Freischaltung der iOS-App (App Group <span className="font-tabular text-[#FFF6F3]">group.studio.surface.mirrie</span>) gemäß Art. 6 Abs. 1 lit. b DSGVO verarbeitet.
            </p>
          </section>

          <section className="py-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#FAD4C8]">3. Zahlungsabwicklung &amp; iOS-Synchronisation</h2>
            <p>
              Web-Abonnements werden über Stripe verarbeitet und mittels anonymer App-User-ID (<span className="font-tabular text-[#FFF6F3]">mir_rc_...</span>) sowie eines 6-stelligen Kopplungscodes mit RevenueCat synchronisiert.
            </p>
          </section>

          <section className="pt-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#FAD4C8]">4. Deine Rechte &amp; 2-Klick-Kündigung</h2>
            <p>
              Du hast jederzeit das Recht auf Auskunft, Berichtigung, Löschung und Datenübertragbarkeit gemäß Art. 15–20 DSGVO sowie auf sofortige Online-Kündigung gemäß § 312k BGB unter <span className="font-tabular text-[#FAD4C8]">/cancel</span>.
            </p>
          </section>
        </FrostedIridescentCard>
      </main>

      <Footer />
    </div>
  );
}
