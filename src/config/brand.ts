export const BRAND_NAME = "Mirrie";
export const BRAND_DOMAIN = "mirrie.app";
export const BRAND_URL = "https://mirrie.app";
export const APP_GROUP_ID = "group.studio.surface.mirrie";
export const APPLE_BUNDLE_ID = "studio.surface.mirrie";
export const APPLE_TEAM_ID = process.env.APPLE_TEAM_ID || "TEAMID";
export const LIVE_APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL?.trim() || "";
export const HAS_LIVE_APP_STORE = LIVE_APP_STORE_URL.length > 0;
export const APP_STORE_URL = LIVE_APP_STORE_URL || "https://mirrie-web.vercel.app/start";
export const SUPPORT_EMAIL = "hello@mirrie.app";

export const LEGAL_ENTITY = {
  company: "Surface Studio GmbH (in Gründung)",
  representative: "Vu Pham",
  street: "Torstraße 112",
  city: "10119 Berlin",
  country: "Deutschland",
  email: "legal@mirrie.app",
  vatNote: "USt-IdNr. gemäß § 27a UStG: DE364918204",
  registerNote: "Amtsgericht Charlottenburg (Berlin)",
};

export const PLANS = {
  annual_3999: {
    id: "annual_3999" as const,
    nameEn: "Mirrie Pro Annual",
    nameDe: "Mirrie Pro Jahresabo",
    priceEur: 39.99,
    weeklyEquivalentEur: 0.77,
    trialDays: 3,
    intervalEn: "year",
    intervalDe: "Jahr",
    badgeEn: "Best Value · Save 87%",
    badgeDe: "Bester Wert · 87% sparen",
  },
  weekly_trial_599: {
    id: "weekly_trial_599" as const,
    nameEn: "Mirrie Pro Weekly",
    nameDe: "Mirrie Pro Wochenabo",
    priceEur: 5.99,
    weeklyEquivalentEur: 5.99,
    trialDays: 3,
    intervalEn: "week",
    intervalDe: "Woche",
    badgeEn: "3-Day Free Trial",
    badgeDe: "3 Tage kostenlos testen",
  },
} as const;

export type PlanId = keyof typeof PLANS;
