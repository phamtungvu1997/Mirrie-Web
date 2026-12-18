import { describe, expect, it } from "vitest";
import {
  SKINCARE_ACTIVES,
  evaluateActivePair,
  extractAndAnalyzeRoutine,
  buildFourNightCycle,
  generatePairingCode,
  normalizePairingCode,
  isValidPairingCode,
} from "@/lib/routine-and-ingredient-engine";
import {
  getAllPairSlugs,
  getPairDataBySlug,
  buildPairJsonLd,
} from "@/lib/pairings-catalog";

describe("Mirrie Multi-Domain Beauty & Ingredient Engine", () => {
  it("contains 60+ cosmetic skincare actives", () => {
    expect(SKINCARE_ACTIVES.length).toBeGreaterThanOrEqual(60);
  });

  it("detects core skincare active clashes and synergies deterministically", () => {
    expect(evaluateActivePair("retinol", "glycolic-acid").severity).toBe("clash");
    expect(evaluateActivePair("vitamin-c", "copper-peptides").severity).toBe("clash");
    expect(evaluateActivePair("benzoyl-peroxide", "tretinoin").severity).toBe("clash");
    expect(evaluateActivePair("salicylic-acid", "niacinamide").severity).toBe("synergy");
    expect(evaluateActivePair("retinol", "niacinamide").severity).toBe("synergy");
  });

  it("flags skincare clash + AM SPF alert and builds a 4-night skin-cycling auto-fix", () => {
    const result = extractAndAnalyzeRoutine({
      url: "https://www.tiktok.com/@glassskin.lab/video/7440123456789",
      rawCaptionOrInci: "7% Glycolic Acid toner, 0.5% Retinol serum, 10% Niacinamide, Ceramides",
      preferredDomain: "skincare",
      locale: "en",
    });

    expect(result.domain).toBe("skincare");
    expect(result.platform).toBe("tiktok");
    expect(result.conflicts.some((c) => c.severity === "clash")).toBe(true);
    expect(result.amSpfAlert).toBe(true);
    expect(result.resolvedSchedule).toHaveLength(4);
    expect(result.resolvedSchedule[0].label).toContain("Night 1");
    expect(result.resolvedSchedule[1].label).toContain("Night 2");

    const deCycle = buildFourNightCycle(["glycolic-acid", "retinal", "ceramides"], "de");
    expect(deCycle).toHaveLength(4);
    expect(deCycle[0].label).toContain("Nacht 1");
  });

  it("parses hair wash-day cycling steps, wait timers, and protein overload clashes", () => {
    const result = extractAndAnalyzeRoutine({
      url: "https://www.instagram.com/reel/hairDemo/",
      rawCaptionOrInci:
        "Rosemary pre-wash scalp oil, clarifying shampoo, peptide bond builder, keratin protein mask, moisture mask, heat protectant",
      preferredDomain: "hair",
      locale: "en",
    });

    expect(result.domain).toBe("hair");
    expect(result.steps.length).toBeGreaterThanOrEqual(5);
    expect(result.steps.some((s) => s.timerLabel === "04:00")).toBe(true);
    expect(result.conflicts.some((c) => c.id === "hair-protein-overload")).toBe(true);
  });

  it("parses nail studio BIAB routines with 10s flash + 60s full LED cure timers and safety guardrail", () => {
    const result = extractAndAnalyzeRoutine({
      url: "https://youtube.com/shorts/biabDemo",
      rawCaptionOrInci:
        "Dry cuticle prep, nail dehydrator, acid-free primer, rubber base coat, BIAB builder apex 10s flash cure + 60s full LED cure, top coat, cuticle oil",
      preferredDomain: "nails",
      locale: "en",
    });

    expect(result.domain).toBe("nails");
    expect(result.steps.some((s) => s.concentration?.includes("60s LED"))).toBe(true);
    expect(result.steps.some((s) => s.concentration?.includes("10s + 60s"))).toBe(true);
    expect(result.conflicts.some((c) => c.id === "nail-cure-guardrail")).toBe(true);
  });

  it("generates and validates 6-character pairing codes omitting ambiguous 0/O/1/I", () => {
    for (let i = 0; i < 40; i++) {
      const code = generatePairingCode();
      expect(code).toMatch(/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{3}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{3}$/);
      expect(code).not.toMatch(/[0O1I]/);
      expect(isValidPairingCode(code)).toBe(true);
    }
    expect(normalizePairingCode("m7k9p2")).toBe("M7K-9P2");
    expect(isValidPairingCode("m7k 9p2")).toBe(true);
    expect(isValidPairingCode("O01-I10")).toBe(false);
  });

  it("pre-generates 30+ programmatic GEO pairing pages with valid JSON-LD schemas", () => {
    const slugs = getAllPairSlugs();
    expect(slugs.length).toBeGreaterThanOrEqual(30);
    expect(slugs).toContain("retinol-and-glycolic-acid");
    expect(slugs).toContain("vitamin-c-and-copper-peptides");
    expect(slugs).toContain("benzoyl-peroxide-and-tretinoin");
    expect(slugs).toContain("salicylic-acid-and-niacinamide");

    const pair = getPairDataBySlug("retinol-and-glycolic-acid");
    expect(pair).not.toBeNull();
    const jsonLd = buildPairJsonLd(pair!);
    const types = jsonLd.map((j) => j["@type"]);
    expect(types).toContain("SoftwareApplication");
    expect(types).toContain("FAQPage");
    expect(types).toContain("BreadcrumbList");
  });
});
