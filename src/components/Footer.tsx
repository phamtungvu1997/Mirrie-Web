"use client";

import React from "react";
import Link from "next/link";
import { BRAND_NAME, SUPPORT_EMAIL } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { COSMETIC_DISCLAIMER_DE, COSMETIC_DISCLAIMER_EN } from "@/lib/routine-and-ingredient-engine";

export function Footer() {
  const { locale } = useI18n();

  return (
    <footer className="mt-24 border-t border-[#18181D]/[0.07] bg-[#FFFFFF]/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 max-w-md">
            <p className="font-editorial text-2xl text-[#18181D]">{BRAND_NAME}</p>
            <p className="text-sm leading-relaxed text-[#6E6E7C]">
              {locale === "de"
                ? "Ruhige, konfliktfreie Pflegepläne für Haut, Haare und Nägel — direkt aus gespeicherten Videos aufs iPhone."
                : "Calm, conflict-checked skincare, hair, and nail routines — shaped from your saved videos for iPhone."}
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-[#6E6E7C]">
            <Link href="/start" className="hover:text-[#18181D] transition-colors">
              {locale === "de" ? "Routine-Quiz" : "Routine Quiz"}
            </Link>
            <Link href="/pair" className="hover:text-[#18181D] transition-colors">
              {locale === "de" ? "Layering-Index" : "Layering Index"}
            </Link>
            <Link href="/cancel" className="hover:text-[#18181D] transition-colors">
              {locale === "de" ? "Abo kündigen (§ 312k BGB)" : "Cancel Subscription"}
            </Link>
            <Link href="/impressum" className="hover:text-[#18181D] transition-colors">
              Impressum
            </Link>
            <Link href="/datenschutz" className="hover:text-[#18181D] transition-colors">
              Datenschutz
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-[#18181D] transition-colors">
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>

        <div className="border-t border-[#18181D]/[0.06] pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#6E6E7C]">
          <p className="max-w-3xl leading-relaxed">
            {locale === "de" ? COSMETIC_DISCLAIMER_DE : COSMETIC_DISCLAIMER_EN}
          </p>
          <p className="shrink-0 font-tabular text-[#8D8D9B]">
            © {new Date().getFullYear()} {BRAND_NAME} · Surface Studio Berlin
          </p>
        </div>
      </div>
    </footer>
  );
}
