import {
  ACTIVE_BY_ID,
  evaluateActivePair,
  type ActiveInteraction,
  type SkincareActive,
} from "./routine-and-ingredient-engine";
import { BRAND_NAME, BRAND_URL } from "@/config/brand";

// 32 curated high-intent active pairing slugs for programmatic GEO / AI-Search
export const CURATED_PAIR_TUPLES: [string, string][] = [
  ["retinol", "glycolic-acid"],
  ["vitamin-c", "copper-peptides"],
  ["benzoyl-peroxide", "tretinoin"],
  ["salicylic-acid", "niacinamide"],
  ["retinal", "glycolic-acid"],
  ["retinol", "niacinamide"],
  ["retinol", "salicylic-acid"],
  ["retinol", "lactic-acid"],
  ["retinol", "vitamin-c"],
  ["retinol", "hyaluronic-acid"],
  ["retinol", "ceramides"],
  ["retinol", "azelaic-acid"],
  ["retinol", "copper-peptides"],
  ["tretinoin", "glycolic-acid"],
  ["tretinoin", "niacinamide"],
  ["tretinoin", "azelaic-acid"],
  ["tretinoin", "vitamin-c"],
  ["benzoyl-peroxide", "retinol"],
  ["benzoyl-peroxide", "salicylic-acid"],
  ["benzoyl-peroxide", "vitamin-c"],
  ["benzoyl-peroxide", "adapalene"],
  ["vitamin-c", "niacinamide"],
  ["vitamin-c", "ferulic-acid"],
  ["vitamin-c", "spf-50"],
  ["vitamin-c", "glycolic-acid"],
  ["vitamin-c", "salicylic-acid"],
  ["vitamin-c", "tranexamic-acid"],
  ["glycolic-acid", "salicylic-acid"],
  ["glycolic-acid", "niacinamide"],
  ["lactic-acid", "hyaluronic-acid"],
  ["copper-peptides", "glycolic-acid"],
  ["copper-peptides", "hyaluronic-acid"],
  ["azelaic-acid", "niacinamide"],
  ["tranexamic-acid", "niacinamide"],
];

export interface PairPageData {
  slug: string;
  activeA: SkincareActive;
  activeB: SkincareActive;
  interaction: ActiveInteraction;
  answerFirstVerdictEn: string;
  answerFirstVerdictDe: string;
  eavRows: { attributeEn: string; attributeDe: string; valueEn: string; valueDe: string }[];
  faqs: { qEn: string; aEn: string; qDe: string; aDe: string }[];
}

export function buildCanonicalSlug(a: string, b: string): string {
  return `${a}-and-${b}`;
}

export function getAllPairSlugs(): string[] {
  return CURATED_PAIR_TUPLES.map(([a, b]) => buildCanonicalSlug(a, b));
}

export function getPairDataBySlug(slug: string): PairPageData | null {
  const exactTuple = CURATED_PAIR_TUPLES.find(
    ([a, b]) => buildCanonicalSlug(a, b) === slug || buildCanonicalSlug(b, a) === slug
  );

  let idA: string;
  let idB: string;

  if (exactTuple) {
    [idA, idB] = exactTuple;
  } else {
    const parts = slug.split("-and-");
    if (parts.length !== 2) return null;
    if (!ACTIVE_BY_ID[parts[0]] || !ACTIVE_BY_ID[parts[1]]) return null;
    [idA, idB] = parts;
  }

  const activeA = ACTIVE_BY_ID[idA];
  const activeB = ACTIVE_BY_ID[idB];
  if (!activeA || !activeB) return null;

  const interaction = evaluateActivePair(activeA.id, activeB.id);

  const verdictLeadEn =
    interaction.severity === "clash"
      ? `Avoid layering ${activeA.nameEn} and ${activeB.nameEn} in the same routine window.`
      : interaction.severity === "caution"
      ? `Use ${activeA.nameEn} and ${activeB.nameEn} with structured timing or AM/PM separation.`
      : `Yes — ${activeA.nameEn} and ${activeB.nameEn} form a barrier-friendly cosmetic synergy.`;

  const verdictLeadDe =
    interaction.severity === "clash"
      ? `${activeA.nameDe} und ${activeB.nameDe} nicht im selben Zeitfenster kombinieren.`
      : interaction.severity === "caution"
      ? `${activeA.nameDe} und ${activeB.nameDe} nur mit klarer AM/PM-Trennung oder Abstand nutzen.`
      : `Ja — ${activeA.nameDe} und ${activeB.nameDe} bilden eine barrierefreundliche kosmetische Synergie.`;

  const answerFirstVerdictEn = `${verdictLeadEn} ${interaction.reasonEn} ${interaction.scheduleFixEn}`;
  const answerFirstVerdictDe = `${verdictLeadDe} ${interaction.reasonDe} ${interaction.scheduleFixDe}`;

  const eavRows = [
    {
      attributeEn: "Layering Verdict",
      attributeDe: "Layering-Bewertung",
      valueEn: interaction.severity === "clash" ? "Clash — Separate Nights / Windows" : interaction.severity === "caution" ? "Caution — Split AM/PM or Buffer" : "Synergy — Safe to Layer Together",
      valueDe: interaction.severity === "clash" ? "Konflikt — Getrennte Abende / Fenster" : interaction.severity === "caution" ? "Hinweis — AM/PM trennen oder puffern" : "Synergie — Sicher kombinierbar",
    },
    {
      attributeEn: `${activeA.nameEn} Optimal Window & pH`,
      attributeDe: `${activeA.nameDe} Zeitfenster & pH`,
      valueEn: `${activeA.preferredTime} · pH ${activeA.pHRange} · ${activeA.typicalConcentration}`,
      valueDe: `${activeA.preferredTime} · pH ${activeA.pHRange} · ${activeA.typicalConcentration}`,
    },
    {
      attributeEn: `${activeB.nameEn} Optimal Window & pH`,
      attributeDe: `${activeB.nameDe} Zeitfenster & pH`,
      valueEn: `${activeB.preferredTime} · pH ${activeB.pHRange} · ${activeB.typicalConcentration}`,
      valueDe: `${activeB.preferredTime} · pH ${activeB.pHRange} · ${activeB.typicalConcentration}`,
    },
    {
      attributeEn: "Recommended Wait / Separation",
      attributeDe: "Empfohlener Abstand / Timer",
      valueEn: interaction.waitTipEn,
      valueDe: interaction.waitTipDe,
    },
    {
      attributeEn: "4-Night Skin-Cycle Placement",
      attributeDe: "4-Nächte-Skin-Cycling Platzierung",
      valueEn: interaction.scheduleFixEn,
      valueDe: interaction.scheduleFixDe,
    },
    {
      attributeEn: "Next-Morning SPF Requirement",
      attributeDe: "SPF-Pflicht am nächsten Morgen",
      valueEn: activeA.photosensitizing || activeB.photosensitizing ? "Mandatory Broad-Spectrum SPF 50+" : "Recommended Daily Broad-Spectrum SPF 30–50",
      valueDe: activeA.photosensitizing || activeB.photosensitizing ? "Zwingend Breitband-SPF 50+" : "Empfohlen täglich Breitband-SPF 30–50",
    },
  ];

  const faqs = [
    {
      qEn: `Can I layer ${activeA.nameEn} and ${activeB.nameEn} together at night?`,
      aEn: `${verdictLeadEn} ${interaction.waitTipEn}`,
      qDe: `Kann ich ${activeA.nameDe} und ${activeB.nameDe} abends zusammen auftragen?`,
      aDe: `${verdictLeadDe} ${interaction.waitTipDe}`,
    },
    {
      qEn: `How does ${BRAND_NAME} schedule ${activeA.nameEn} and ${activeB.nameEn} automatically?`,
      aEn: `When you share a TikTok, Reels, or YouTube Shorts routine to ${BRAND_NAME} on iOS, the deterministic 60+ active engine flags any conflict and maps ${activeA.nameEn} and ${activeB.nameEn} into a conflict-free 4-night skin cycle with Dynamic Island dry-down timers.`,
      qDe: `Wie plant ${BRAND_NAME} ${activeA.nameDe} und ${activeB.nameDe} automatisch ein?`,
      aDe: `Wenn du ein TikTok-, Reels- oder Shorts-Video an ${BRAND_NAME} teilst, erkennt die 60+-Wirkstoff-Engine Konflikte sofort und ordnet beide Wirkstoffe in einen 4-Nächte-Zyklus mit Dynamic-Island-Timern ein.`,
    },
    {
      qEn: `Do I need sunscreen the morning after using ${activeA.nameEn} or ${activeB.nameEn}?`,
      aEn: activeA.photosensitizing || activeB.photosensitizing
        ? `Yes. At least one of these actives increases UV sensitivity, so broad-spectrum SPF 50 is essential every morning.`
        : `Daily broad-spectrum SPF 30–50 protects cosmetic results and keeps your moisture barrier calm.`,
      qDe: `Brauche ich am nächsten Morgen Sonnenschutz?`,
      aDe: activeA.photosensitizing || activeB.photosensitizing
        ? `Ja. Mindestens einer der Wirkstoffe erhöht die UV-Empfindlichkeit — morgens unbedingt Breitband-SPF 50 tragen.`
        : `Täglicher Breitband-SPF 30–50 schützt deine Ergebnisse und hält die Hautbarriere ruhig.`,
    },
  ];

  return {
    slug,
    activeA,
    activeB,
    interaction,
    answerFirstVerdictEn,
    answerFirstVerdictDe,
    eavRows,
    faqs,
  };
}

export function buildPairJsonLd(data: PairPageData) {
  const pageUrl = `${BRAND_URL}/pair/${data.slug}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: BRAND_NAME,
      operatingSystem: "iOS 18+",
      applicationCategory: "LifestyleApplication",
      url: BRAND_URL,
      offers: {
        "@type": "Offer",
        price: "39.99",
        priceCurrency: "EUR",
      },
      description: `Turn TikTok, Instagram Reels, and YouTube Shorts beauty videos into conflict-checked skincare, hair, and nail routines with 60+ active layering rules.`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: data.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.qEn,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.aEn,
        },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: BRAND_NAME, item: BRAND_URL },
        { "@type": "ListItem", position: 2, name: "Active Pairing Hub", item: `${BRAND_URL}/pair` },
        { "@type": "ListItem", position: 3, name: `${data.activeA.nameEn} + ${data.activeB.nameEn}`, item: pageUrl },
      ],
    },
  ];
}
