"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "en" | "de";

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: "en",
  setLocale: () => {},
  toggleLocale: () => {},
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("mirrie_locale");
      if (saved === "de" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
        return;
      }
      if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("de")) {
        setLocaleState("de");
        document.documentElement.lang = "de";
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem("mirrie_locale", next);
      document.documentElement.lang = next;
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLocale = () => setLocale(locale === "en" ? "de" : "en");

  return (
    <I18nContext.Provider value={{ locale, setLocale, toggleLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
