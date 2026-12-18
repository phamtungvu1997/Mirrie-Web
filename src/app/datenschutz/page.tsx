import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MorningAuraCanvas } from "@/components/lovi/MorningAuraCanvas";
import { LoviCard } from "@/components/lovi/LoviCard";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
};

export default function DatenschutzPage() {
  return (
    <div className="relative min-h-screen flex flex-col">
      <MorningAuraCanvas warmth={0.5} />
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#18181D]">Datenschutzerklärung</h1>
          <p className="text-sm text-[#6E6E7C]">DSGVO-Hinweise für {BRAND_NAME}</p>
        </div>

        <LoviCard padding="lg" className="divide-y divide-[#18181D]/[0.07] text-sm leading-relaxed text-[#6E6E7C]">
          <section className="pb-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#18181D]">1. Verantwortlicher (Art. 4 Abs. 7 DSGVO)</h2>
            <p>Surface Studio GmbH (in Gründung), Torstraße 112, 10119 Berlin, Deutschland · Kontakt: legal@mirrie.app</p>
          </section>

          <section className="py-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#18181D]">2. Verarbeitung von Quiz- &amp; Routinedaten</h2>
            <p>
              Deine Angaben aus dem Routine-Quiz (Pflegebereiche, Kosmetik-Wirkstoffe, Produktanzahl) sowie extrahierte Videolinks werden ausschließlich zur Berechnung deines persönlichen Mirrie-Zeitplans und zur Freischaltung der iOS-App (App Group <span className="font-tabular text-[#18181D]">group.studio.surface.mirrie</span>) gemäß Art. 6 Abs. 1 lit. b DSGVO verarbeitet.
            </p>
          </section>

          <section className="py-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#18181D]">3. Zahlungsabwicklung &amp; iOS-Synchronisation</h2>
            <p>
              Web-Abonnements werden über Stripe verarbeitet und mittels anonymer App-User-ID (<span className="font-tabular text-[#18181D]">mir_rc_...</span>) sowie eines 6-stelligen Kopplungscodes mit der iPhone-App synchronisiert.
            </p>
          </section>

          <section className="pt-5 space-y-1.5">
            <h2 className="text-base font-semibold text-[#18181D]">4. Deine Rechte &amp; 2-Klick-Kündigung</h2>
            <p>
              Du hast jederzeit das Recht auf Auskunft, Berichtigung, Löschung und Datenübertragbarkeit gemäß Art. 15–20 DSGVO sowie auf sofortige Online-Kündigung gemäß § 312k BGB unter{" "}
              <Link href="/cancel" className="font-tabular text-[#5965E8] underline hover:text-[#4955D9]">
                /cancel
              </Link>
              .
            </p>
          </section>
        </LoviCard>
      </main>

      <Footer />
    </div>
  );
}
