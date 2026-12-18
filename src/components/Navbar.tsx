"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { BRAND_NAME } from "@/config/brand";
import { useI18n } from "@/lib/i18n";
import { LoviPrimaryButton } from "@/components/lovi/LoviPrimaryButton";

export function Navbar() {
  const { locale, toggleLocale } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-[#18181D]/[0.06] bg-[#F7F7FA]/82 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="relative h-8 w-8 sm:h-9 sm:w-9 overflow-hidden rounded-[11px] border border-[#18181D]/[0.08] shadow-[0_4px_12px_rgba(23,23,27,0.08)]">
            <Image
              src="/mirrie-icon-glaze.webp"
              alt={`${BRAND_NAME} app icon`}
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <span className="font-editorial text-xl sm:text-2xl leading-none tracking-[-0.025em] text-[#18181D]">
            {BRAND_NAME}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E6E7C]">
          <Link href="/#live-import" className="hover:text-[#18181D] transition-colors">
            {locale === "de" ? "Routine-Import" : "Routine Import"}
          </Link>
          <Link href="/#active-mixer" className="hover:text-[#18181D] transition-colors">
            {locale === "de" ? "Wirkstoff-Check" : "Active Check"}
          </Link>
          <Link href="/pair" className="hover:text-[#18181D] transition-colors">
            {locale === "de" ? "Layering-Index" : "Layering Index"}
          </Link>
          <Link href="/#ios-craft" className="hover:text-[#18181D] transition-colors">
            {locale === "de" ? "Für iPhone" : "For iPhone"}
          </Link>
          <Link href="/#faq" className="hover:text-[#18181D] transition-colors">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Switch language"
            data-testid="locale-toggle"
            className="inline-flex items-center gap-1 rounded-full border border-[#18181D]/[0.08] bg-white px-3 py-1.5 font-tabular text-xs font-medium text-[#6E6E7C] shadow-[0_2px_8px_rgba(23,23,27,0.03)] hover:border-[#5965E8]/35 hover:text-[#18181D] transition-colors cursor-pointer"
          >
            <span className={locale === "en" ? "text-[#18181D] font-semibold" : "opacity-55"}>EN</span>
            <span className="opacity-30">/</span>
            <span className={locale === "de" ? "text-[#18181D] font-semibold" : "opacity-55"}>DE</span>
          </button>

          <LoviPrimaryButton href="/start" size="sm">
            {locale === "de" ? "Routine starten" : "Build Routine"}
          </LoviPrimaryButton>
        </div>
      </div>
    </header>
  );
}
