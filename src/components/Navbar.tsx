"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BRAND_NAME } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { SculptedPeachGlazeButton } from "@/components/peach-glaze/SculptedPeachGlazeButton";

export function Navbar() {
  const { locale, toggleLocale } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-[#FAD4C8]/12 bg-[#23092F]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="relative h-8 w-8 sm:h-9 sm:w-9 overflow-hidden rounded-[10px] border border-[#FAD4C8]/40 shadow-[0_6px_16px_rgba(11,1,16,0.52)]">
            <Image
              src="/mirrie-icon-glaze.webp"
              alt={`${BRAND_NAME} app icon`}
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <span className="font-editorial text-xl sm:text-2xl leading-none tracking-[-0.025em] text-[#FFF6F3]">
            {BRAND_NAME}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-[#CBB2CE]">
          <Link href="/#live-import" className="hover:text-[#FFF6F3] transition-colors">
            {locale === "de" ? "Live-Import" : "Live Import"}
          </Link>
          <Link href="/#active-mixer" className="hover:text-[#FFF6F3] transition-colors">
            {locale === "de" ? "Wirkstoff-Check" : "Active Mixer"}
          </Link>
          <Link href="/pair" className="hover:text-[#FFF6F3] transition-colors">
            {locale === "de" ? "Layering-Index" : "Layering Index"}
          </Link>
          <Link href="/#ios-craft" className="hover:text-[#FFF6F3] transition-colors">
            {locale === "de" ? "Für iOS" : "For iOS"}
          </Link>
          <Link href="/#faq" className="hover:text-[#FFF6F3] transition-colors">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Toggle language EN or DE"
            className="font-tabular rounded-full border border-[#FAD4C8]/25 bg-[#1C0626]/70 px-2.5 py-1.5 text-[11px] font-medium text-[#FAD4C8] hover:border-[#FAD4C8]/55 transition-colors cursor-pointer"
          >
            <span className={locale === "en" ? "text-[#FFF6F3]" : "text-[#CBB2CE]/55"}>EN</span>
            <span className="mx-1 text-[#CBB2CE]/35">|</span>
            <span className={locale === "de" ? "text-[#FFF6F3]" : "text-[#CBB2CE]/55"}>DE</span>
          </button>

          <SculptedPeachGlazeButton href="/start" size="sm" className="whitespace-nowrap">
            <span className="sm:hidden">{locale === "de" ? "Starten →" : "Start →"}</span>
            <span className="hidden sm:inline">
              {locale === "de" ? "Routine bauen →" : "Build My Routine →"}
            </span>
          </SculptedPeachGlazeButton>
        </div>
      </div>
    </header>
  );
}
