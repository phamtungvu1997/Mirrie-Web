"use client";

import React from "react";
import Link from "next/link";
import { BRAND_NAME } from "@/config/brand";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { locale } = useI18n();

  return (
    <footer className="mt-20 border-t border-[#FAD4C8]/14 bg-[#1C0626]/80 backdrop-blur-lg">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-editorial text-2xl text-[#FFF6F3]">{BRAND_NAME}</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#CBB2CE]">
              {locale === "de"
                ? "Ausschließlich kosmetische Routinenplanung und Formulierungs-Layering-Hinweise — keine medizinische oder dermatologische Beratung."
                : "Cosmetic routine scheduling and formulation layering guidance only — not medical or dermatological advice."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#CBB2CE]">
            <Link href="/pair" className="hover:text-[#FAD4C8] transition-colors">
              {locale === "de" ? "Wirkstoff-Kombis" : "Active Pairings"}
            </Link>
            <Link href="/cancel" className="text-[#FAD4C8] hover:underline font-medium">
              {locale === "de" ? "Verträge hier kündigen (§ 312k BGB)" : "Cancel Subscription (§ 312k BGB)"}
            </Link>
            <Link href="/impressum" className="hover:text-[#FAD4C8] transition-colors">
              Impressum
            </Link>
            <Link href="/datenschutz" className="hover:text-[#FAD4C8] transition-colors">
              Datenschutz
            </Link>
          </div>
        </div>
        <div className="mt-6 border-t border-[#FAD4C8]/10 pt-5 text-[11px] text-[#CBB2CE]/70 flex flex-wrap justify-between gap-2">
          <span>© {new Date().getFullYear()} {BRAND_NAME} · Peach Glaze 3D Studio</span>
          <span className="font-tabular">iOS 18+ · App Group group.studio.surface.mirrie</span>
        </div>
      </div>
    </footer>
  );
}
