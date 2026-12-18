"use client";

import React from "react";
import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { locale } = useI18n();

  return (
    <footer className="mt-20 border-t border-[#FAD4C8]/12 bg-[#0b0607]/75 backdrop-blur-lg">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md space-y-2">
            <p className="font-editorial text-2xl text-[#FFF7F4]">{BRAND_NAME}</p>
            <p className="text-xs leading-relaxed text-[#C9B8B3]/85">
              {locale === "de"
                ? "Ausschließlich kosmetische Routinenplanung und Formulierungs-Hinweise — keine medizinische oder dermatologische Beratung."
                : "Cosmetic routine scheduling and formulation layering guidance only — not medical or dermatological advice."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#C9B8B3]">
            <Link href="/pair" className="hover:text-[#FFF7F4] transition-colors">
              {locale === "de" ? "Wirkstoff-Index" : "Active Pairings"}
            </Link>
            <Link href="/cancel" className="text-[#FAD4C8] hover:underline font-medium">
              {locale === "de" ? "Verträge hier kündigen (§ 312k BGB)" : "Cancel Subscription (§ 312k BGB)"}
            </Link>
            <Link href="/impressum" className="hover:text-[#FFF7F4] transition-colors">
              Impressum
            </Link>
            <Link href="/datenschutz" className="hover:text-[#FFF7F4] transition-colors">
              Datenschutz
            </Link>
          </div>
        </div>
        <div className="mt-7 border-t border-[#FAD4C8]/10 pt-5 text-[11px] text-[#C9B8B3]/65 flex flex-wrap justify-between gap-2">
          <span>© {new Date().getFullYear()} {BRAND_NAME} · Berlin</span>
          <span className="font-tabular">iOS 18+ · group.studio.surface.mirrie</span>
        </div>
      </div>
    </footer>
  );
}
