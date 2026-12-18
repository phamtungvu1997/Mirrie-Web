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
    <header className="sticky top-0 z-40 border-b border-[#FAD4C8]/15 bg-[#23092F]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[#FAD4C8]/45 shadow-[0_6px_16px_rgba(11,1,16,0.55)]">
            <Image
              src="/mirrie-icon-glaze.webp"
              alt={`${BRAND_NAME} Peach Glaze 3D icon`}
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <span className="font-editorial text-2xl leading-none text-[#FFF6F3]">
            {BRAND_NAME}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-[#CBB2CE]">
          <Link href="/#live-import" className="hover:text-[#FAD4C8] transition-colors">
            {locale === "de" ? "Live-Import" : "Live Import"}
          </Link>
          <Link href="/#active-mixer" className="hover:text-[#FAD4C8] transition-colors">
            {locale === "de" ? "Wirkstoff-Mixer" : "Active Mixer"}
          </Link>
          <Link href="/pair" className="hover:text-[#FAD4C8] transition-colors">
            {locale === "de" ? "Layering-Lexikon" : "Pairing Hub"}
          </Link>
          <Link href="/#ios-craft" className="hover:text-[#FAD4C8] transition-colors">
            {locale === "de" ? "iOS Craft" : "iOS Craft"}
          </Link>
          <Link href="/#faq" className="hover:text-[#FAD4C8] transition-colors">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Toggle language EN or DE"
            className="font-tabular rounded-full border border-[#FAD4C8]/30 bg-[#1C0626]/70 px-3 py-1.5 text-xs font-medium text-[#FAD4C8] hover:border-[#FAD4C8]/60 transition-colors cursor-pointer"
          >
            <span className={locale === "en" ? "text-[#FFF6F3]" : "text-[#CBB2CE]/60"}>EN</span>
            <span className="mx-1 text-[#CBB2CE]/40">|</span>
            <span className={locale === "de" ? "text-[#FFF6F3]" : "text-[#CBB2CE]/60"}>DE</span>
          </button>

          <SculptedPeachGlazeButton href="/start" size="sm">
            {locale === "de" ? "Routine bauen →" : "Build My Routine →"}
          </SculptedPeachGlazeButton>
        </div>
      </div>
    </header>
  );
}
