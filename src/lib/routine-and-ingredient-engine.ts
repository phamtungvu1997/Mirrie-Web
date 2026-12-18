export type BeautyDomain = "skincare" | "hair" | "nails";
export type InteractionSeverity = "clash" | "caution" | "synergy";
export type ActiveCategory =
  | "retinoid"
  | "aha"
  | "bha"
  | "pha"
  | "benzoyl_peroxide"
  | "vitamin_c_pure"
  | "vitamin_c_derivative"
  | "copper_peptide"
  | "peptide"
  | "niacinamide"
  | "azelaic"
  | "brightener"
  | "barrier"
  | "humectant"
  | "antioxidant"
  | "spf"
  | "enzyme";

export interface SkincareActive {
  id: string;
  nameEn: string;
  nameDe: string;
  aliases: string[];
  category: ActiveCategory;
  photosensitizing: boolean;
  typicalConcentration: string;
  preferredTime: "AM" | "PM" | "AM/PM";
  pHRange: string;
  waitTimeSeconds: number;
  summaryEn: string;
  summaryDe: string;
}

export interface ActiveInteraction {
  activeA: string;
  activeB: string;
  severity: InteractionSeverity;
  titleEn: string;
  titleDe: string;
  reasonEn: string;
  reasonDe: string;
  waitTipEn: string;
  waitTipDe: string;
  scheduleFixEn: string;
  scheduleFixDe: string;
  slug: string;
}

export interface RoutineStep {
  order: number;
  name: string;
  productType: string;
  activeIds: string[];
  concentration?: string;
  dosage: string;
  waitSeconds: number;
  timerLabel?: string;
  timeOfDay: "AM" | "PM" | "WASH" | "STUDIO";
  shelfMatched: boolean;
  notes: string;
}

export interface RoutineConflict {
  id: string;
  severity: "clash" | "caution";
  title: string;
  detail: string;
  affectedSteps: number[];
  affectedActives: string[];
  fixSummary: string;
}

export interface NightCyclePlan {
  night: number;
  label: string;
  focus: string;
  steps: string[];
  accent: "peach" | "specular" | "safe";
}

export interface ExtractedRoutineResult {
  id: string;
  domain: BeautyDomain;
  platform: "tiktok" | "instagram" | "youtube" | "paste";
  sourceUrl?: string;
  title: string;
  cosmeticDisclaimer: string;
  steps: RoutineStep[];
  detectedActives: string[];
  conflicts: RoutineConflict[];
  amSpfAlert: boolean;
  amSpfMessage?: string;
  resolvedSchedule: NightCyclePlan[];
  shelfMatchCount: number;
  estimatedSavedEur: number;
}

export const COSMETIC_DISCLAIMER_EN =
  "Cosmetic routine scheduling and formulation layering guidance only — not medical or dermatological advice.";
export const COSMETIC_DISCLAIMER_DE =
  "Ausschließlich kosmetische Routinenplanung und Hinweise zur Wirkstoff-Kombination — keine medizinische oder dermatologische Beratung.";

// 64 cosmetic skincare actives synchronized with MirrieCore
export const SKINCARE_ACTIVES: SkincareActive[] = [
  // Retinoids (6)
  { id: "retinol", nameEn: "Retinol", nameDe: "Retinol", aliases: ["retinol", "0.3% retinol", "0.5% retinol", "1% retinol", "vitamin a"], category: "retinoid", photosensitizing: true, typicalConcentration: "0.1% – 1.0%", preferredTime: "PM", pHRange: "5.5 – 6.0", waitTimeSeconds: 90, summaryEn: "Classic cosmetic Vitamin A ester for evening skin-cycling.", summaryDe: "Klassischer kosmetischer Vitamin-A-Wirkstoff für das Abend-Skin-Cycling." },
  { id: "retinal", nameEn: "Retinaldehyde (Retinal)", nameDe: "Retinaldehyd (Retinal)", aliases: ["retinal", "retinaldehyde", "0.05% retinal", "0.1% retinal"], category: "retinoid", photosensitizing: true, typicalConcentration: "0.05% – 0.1%", preferredTime: "PM", pHRange: "5.5 – 6.5", waitTimeSeconds: 90, summaryEn: "Fast-converting evening retinoid requiring barrier-first buffering.", summaryDe: "Schnell umwandelndes Abend-Retinoid mit Fokus auf Barriereschutz." },
  { id: "tretinoin", nameEn: "Tretinoin", nameDe: "Tretinoin", aliases: ["tretinoin", "retinoic acid", "0.025% tret", "0.05% tret"], category: "retinoid", photosensitizing: true, typicalConcentration: "0.025% – 0.05%", preferredTime: "PM", pHRange: "5.5 – 6.0", waitTimeSeconds: 120, summaryEn: "High-potency retinoid best paired with minimalist ceramide nights.", summaryDe: "Hochpotentes Retinoid, ideal kombiniert mit minimalistischen Ceramid-Abenden." },
  { id: "adapalene", nameEn: "Adapalene", nameDe: "Adapalen", aliases: ["adapalene", "0.1% adapalene", "differin"], category: "retinoid", photosensitizing: true, typicalConcentration: "0.1%", preferredTime: "PM", pHRange: "5.0 – 6.0", waitTimeSeconds: 90, summaryEn: "Photo-stable synthetic retinoid often used in blemish-prone PM routines.", summaryDe: "Lichtstabiles Retinoid für abendliche Routinen bei zu Unreinheiten neigender Haut." },
  { id: "granactive-retinoid", nameEn: "Granactive Retinoid (HPR)", nameDe: "Granactive Retinoid (HPR)", aliases: ["granactive retinoid", "hydroxypinacolone retinoate", "hpr"], category: "retinoid", photosensitizing: true, typicalConcentration: "2% – 5%", preferredTime: "PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 60, summaryEn: "Gentle cosmetic retinoid ester suitable for sensitive skin-cycling.", summaryDe: "Sanfter kosmetischer Retinoid-Ester für sensibles Skin-Cycling." },
  { id: "bakuchiol", nameEn: "Bakuchiol", nameDe: "Bakuchiol", aliases: ["bakuchiol"], category: "barrier", photosensitizing: false, typicalConcentration: "0.5% – 1.0%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 45, summaryEn: "Botanical retinoid alternative that layers gently with most formulas.", summaryDe: "Pflanzliche Retinoid-Alternative, die sich sanft mit den meisten Formeln layern lässt." },

  // AHAs (6)
  { id: "glycolic-acid", nameEn: "Glycolic Acid (AHA)", nameDe: "Glykolsäure (AHA)", aliases: ["glycolic", "glycolic acid", "7% glycolic", "aha toner"], category: "aha", photosensitizing: true, typicalConcentration: "5% – 10%", preferredTime: "PM", pHRange: "3.2 – 3.8", waitTimeSeconds: 90, summaryEn: "Smallest-molecule AHA for surface smoothness and radiance.", summaryDe: "Kleinstmolekulare AHA für glatte Oberfläche und ebenmäßigen Glow." },
  { id: "lactic-acid", nameEn: "Lactic Acid (AHA)", nameDe: "Milchsäure (AHA)", aliases: ["lactic acid", "5% lactic", "10% lactic"], category: "aha", photosensitizing: true, typicalConcentration: "5% – 10%", preferredTime: "PM", pHRange: "3.5 – 4.0", waitTimeSeconds: 90, summaryEn: "Humectant-leaning AHA offering gentler surface exfoliation.", summaryDe: "Feuchtigkeitsbindende AHA für sanfteres Oberflächen-Peeling." },
  { id: "mandelic-acid", nameEn: "Mandelic Acid (AHA)", nameDe: "Mandelsäure (AHA)", aliases: ["mandelic", "mandelic acid"], category: "aha", photosensitizing: true, typicalConcentration: "5% – 10%", preferredTime: "PM", pHRange: "3.5 – 4.2", waitTimeSeconds: 60, summaryEn: "Large-molecule AHA with slower penetration for reactive skin.", summaryDe: "Großmolekulare AHA mit langsamerer Penetration für reaktive Haut." },
  { id: "malic-acid", nameEn: "Malic Acid (AHA)", nameDe: "Apfelsäure (AHA)", aliases: ["malic acid"], category: "aha", photosensitizing: true, typicalConcentration: "2% – 5%", preferredTime: "PM", pHRange: "3.5 – 4.0", waitTimeSeconds: 60, summaryEn: "Supporting AHA frequently blended into resurfacing toners.", summaryDe: "Ergänzende AHA, häufig in klärenden Peeling-Tonern enthalten." },
  { id: "tartaric-acid", nameEn: "Tartaric Acid (AHA)", nameDe: "Weinsäure (AHA)", aliases: ["tartaric acid"], category: "aha", photosensitizing: true, typicalConcentration: "1% – 4%", preferredTime: "PM", pHRange: "3.5 – 4.0", waitTimeSeconds: 60, summaryEn: "Antioxidant AHA supporting pH balance in resurfacing blends.", summaryDe: "Antioxidative AHA zur pH-Unterstützung in Peeling-Blends." },
  { id: "citric-acid", nameEn: "Citric Acid (AHA)", nameDe: "Zitronensäure (AHA)", aliases: ["citric acid"], category: "aha", photosensitizing: true, typicalConcentration: "1% – 5%", preferredTime: "PM", pHRange: "3.2 – 4.0", waitTimeSeconds: 60, summaryEn: "Brightening AHA used in exfoliating peels and pH adjusters.", summaryDe: "Aufhellende AHA für Peelings und pH-Regulierung." },

  // BHAs (3)
  { id: "salicylic-acid", nameEn: "Salicylic Acid (BHA)", nameDe: "Salicylsäure (BHA)", aliases: ["salicylic", "salicylic acid", "2% bha", "bha"], category: "bha", photosensitizing: true, typicalConcentration: "0.5% – 2.0%", preferredTime: "PM", pHRange: "3.2 – 4.0", waitTimeSeconds: 90, summaryEn: "Oil-soluble BHA that clears pore congestion and excess sebum.", summaryDe: "Fettlösliche BHA zur Klärung der Poren und überschüssigen Talgs." },
  { id: "betaine-salicylate", nameEn: "Betaine Salicylate", nameDe: "Betain-Salicylat", aliases: ["betaine salicylate"], category: "bha", photosensitizing: true, typicalConcentration: "2% – 4%", preferredTime: "PM", pHRange: "3.8 – 4.5", waitTimeSeconds: 60, summaryEn: "K-beauty gentle BHA derivative for daily pore refinement.", summaryDe: "Sanftes K-Beauty-BHA-Derivat zur feinen Porenklärung." },
  { id: "lha", nameEn: "Lipo-Hydroxy Acid (LHA)", nameDe: "Lipo-Hydroxysäure (LHA)", aliases: ["lha", "capryloyl salicylic acid"], category: "bha", photosensitizing: true, typicalConcentration: "0.3% – 1.0%", preferredTime: "PM", pHRange: "5.0 – 5.5", waitTimeSeconds: 60, summaryEn: "Skin-pH oil-soluble salicylic derivative for gentle refinement.", summaryDe: "Haut-pH-freundliches BHA-Derivat für sanfte Texturverfeinerung." },

  // PHAs (2)
  { id: "gluconolactone", nameEn: "Gluconolactone (PHA)", nameDe: "Gluconolacton (PHA)", aliases: ["gluconolactone", "pha"], category: "pha", photosensitizing: false, typicalConcentration: "4% – 10%", preferredTime: "AM/PM", pHRange: "3.8 – 4.5", waitTimeSeconds: 45, summaryEn: "Hydrating polyhydroxy acid with antioxidant barrier support.", summaryDe: "Feuchtigkeitsspendende Polyhydroxysäure mit antioxidativem Barriereschutz." },
  { id: "lactobionic-acid", nameEn: "Lactobionic Acid (PHA)", nameDe: "Lactobionsäure (PHA)", aliases: ["lactobionic acid"], category: "pha", photosensitizing: false, typicalConcentration: "2% – 8%", preferredTime: "AM/PM", pHRange: "3.8 – 4.5", waitTimeSeconds: 45, summaryEn: "Ultra-gentle hydrating PHA for sensitive evening layering.", summaryDe: "Ultramilde, hydratisierende PHA für sensibles Abend-Layering." },

  // Benzoyl Peroxide & Sulfur (2)
  { id: "benzoyl-peroxide", nameEn: "Benzoyl Peroxide", nameDe: "Benzoylperoxid", aliases: ["benzoyl peroxide", "bpo", "2.5% bpo", "5% bpo"], category: "benzoyl_peroxide", photosensitizing: true, typicalConcentration: "2.5% – 5.0%", preferredTime: "AM", pHRange: "4.5 – 5.5", waitTimeSeconds: 120, summaryEn: "Strong oxidizing active that destabilizes unbuffered retinoids and Vitamin C.", summaryDe: "Stark oxidierender Wirkstoff, der ungepufferte Retinoide und Vitamin C destabilisiert." },
  { id: "sulfur", nameEn: "Colloidal Sulfur", nameDe: "Kolloidaler Schwefel", aliases: ["sulfur", "colloidal sulfur"], category: "bha", photosensitizing: false, typicalConcentration: "3% – 10%", preferredTime: "PM", pHRange: "5.0 – 6.0", waitTimeSeconds: 60, summaryEn: "Clarifying wash-off or spot active best kept separate from strong acids.", summaryDe: "Klärender Wash-off- oder Spot-Wirkstoff, getrennt von starken Säuren halten." },

  // Vitamin C (5)
  { id: "vitamin-c", nameEn: "L-Ascorbic Acid (Vitamin C)", nameDe: "L-Ascorbinsäure (Vitamin C)", aliases: ["vitamin c", "l-ascorbic acid", "ascorbic acid", "15% vitamin c", "20% vitamin c"], category: "vitamin_c_pure", photosensitizing: false, typicalConcentration: "10% – 20%", preferredTime: "AM", pHRange: "2.5 – 3.5", waitTimeSeconds: 60, summaryEn: "Low-pH pure Vitamin C powerhouse ideal for morning antioxidant layering under SPF.", summaryDe: "Reines Vitamin C bei niedrigem pH — ideal für morgendliches Layering unter SPF." },
  { id: "thd-ascorbate", nameEn: "THD Ascorbate", nameDe: "THD-Ascorbat", aliases: ["thd ascorbate", "tetrahexyldecyl ascorbate"], category: "vitamin_c_derivative", photosensitizing: false, typicalConcentration: "5% – 15%", preferredTime: "AM/PM", pHRange: "5.5 – 6.5", waitTimeSeconds: 45, summaryEn: "Oil-soluble Vitamin C derivative with high layering compatibility.", summaryDe: "Fettlösliches Vitamin-C-Derivat mit hoher Layering-Verträglichkeit." },
  { id: "ethyl-ascorbic-acid", nameEn: "3-O-Ethyl Ascorbic Acid", nameDe: "3-O-Ethyl-Ascorbinsäure", aliases: ["ethyl ascorbic acid", "3-o-ethyl ascorbic"], category: "vitamin_c_derivative", photosensitizing: false, typicalConcentration: "5% – 15%", preferredTime: "AM", pHRange: "4.5 – 5.5", waitTimeSeconds: 45, summaryEn: "Stable water/oil-compatible Vitamin C ester for daily glow.", summaryDe: "Stabiler Vitamin-C-Ester für täglichen Glow ohne starken pH-Stress." },
  { id: "sodium-ascorbyl-phosphate", nameEn: "Sodium Ascorbyl Phosphate (SAP)", nameDe: "Natriumascorbylphosphat (SAP)", aliases: ["sodium ascorbyl phosphate", "sap"], category: "vitamin_c_derivative", photosensitizing: false, typicalConcentration: "5% – 10%", preferredTime: "AM", pHRange: "6.0 – 7.0", waitTimeSeconds: 45, summaryEn: "Gentle neutral-pH Vitamin C derivative friendly to blemish-prone routines.", summaryDe: "Sanftes Vitamin-C-Derivat im neutralen pH-Bereich." },
  { id: "ascorbyl-glucoside", nameEn: "Ascorbyl Glucoside", nameDe: "Ascorbylglucosid", aliases: ["ascorbyl glucoside"], category: "vitamin_c_derivative", photosensitizing: false, typicalConcentration: "8% – 12%", preferredTime: "AM", pHRange: "5.5 – 6.5", waitTimeSeconds: 45, summaryEn: "Mild brightening Vitamin C derivative that layers effortlessly under sunscreen.", summaryDe: "Mildes Vitamin-C-Derivat, das mühelos unter Sonnenschutz liegt." },

  // Peptides (5)
  { id: "copper-peptides", nameEn: "Copper Peptides (GHK-Cu)", nameDe: "Kupferpeptide (GHK-Cu)", aliases: ["copper peptides", "copper peptide", "ghk-cu", "copper tripeptide"], category: "copper_peptide", photosensitizing: false, typicalConcentration: "1% – 2%", preferredTime: "AM/PM", pHRange: "5.5 – 7.0", waitTimeSeconds: 60, summaryEn: "Restorative blue-tinted peptide complex sensitive to low-pH acids and pure Vitamin C.", summaryDe: "Regenerierender Peptidkomplex, empfindlich gegenüber sauren pH-Werten und reinem Vitamin C." },
  { id: "matrixyl", nameEn: "Matrixyl 3000 (Signal Peptides)", nameDe: "Matrixyl 3000 (Signalpeptide)", aliases: ["matrixyl", "matrixyl 3000", "palmitoyl tripeptide", "signal peptides"], category: "peptide", photosensitizing: false, typicalConcentration: "3% – 10%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 45, summaryEn: "Plumping signal peptides that support bounce and barrier recovery.", summaryDe: "Aufpolsternde Signalpeptide für Spannkraft und Barriereregeneration." },
  { id: "argireline", nameEn: "Argireline (Acetyl Hexapeptide-8)", nameDe: "Argireline (Acetyl Hexapeptide-8)", aliases: ["argireline", "acetyl hexapeptide-8"], category: "peptide", photosensitizing: false, typicalConcentration: "5% – 10%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 45, summaryEn: "Expression-line smoothing peptide best layered on clean skin.", summaryDe: "Glättendes Peptid für Mimikzonen, ideal auf sauberer Haut." },
  { id: "collagen-peptides", nameEn: "Bio-Peptide Complex", nameDe: "Bio-Peptid-Komplex", aliases: ["peptides", "multi-peptide", "collagen peptides"], category: "peptide", photosensitizing: false, typicalConcentration: "2% – 5%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 45, summaryEn: "Versatile peptide blend for recovery nights and AM hydration.", summaryDe: "Vielseitiger Peptid-Blend für Erholungsnächte und morgendliche Pflege." },
  { id: "egf", nameEn: "Growth Factors (EGF)", nameDe: "Wachstumsfaktoren (EGF)", aliases: ["egf", "growth factors", "sh-oligopeptide-1"], category: "peptide", photosensitizing: false, typicalConcentration: "0.1% – 1%", preferredTime: "PM", pHRange: "5.5 – 7.0", waitTimeSeconds: 60, summaryEn: "Delicate bio-signaling proteins best kept away from low-pH acids.", summaryDe: "Empfindliche Signalproteine, die getrennt von starken Säuren aufgetragen werden sollten." },

  // Niacinamide, Azelaic, Brighteners (9)
  { id: "niacinamide", nameEn: "Niacinamide (Vitamin B3)", nameDe: "Niacinamid (Vitamin B3)", aliases: ["niacinamide", "vitamin b3", "5% niacinamide", "10% niacinamide"], category: "niacinamide", photosensitizing: false, typicalConcentration: "2% – 10%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 30, summaryEn: "Barrier-fortifying multitasker that buffers retinoids and pairs cleanly with BHA.", summaryDe: "Barriere-stärkender Allrounder, der Retinoide puffert und mit BHA harmoniert." },
  { id: "azelaic-acid", nameEn: "Azelaic Acid", nameDe: "Azelainsäure", aliases: ["azelaic", "azelaic acid", "10% azelaic", "15% azelaic"], category: "azelaic", photosensitizing: false, typicalConcentration: "10% – 15%", preferredTime: "AM/PM", pHRange: "4.5 – 5.2", waitTimeSeconds: 60, summaryEn: "Calming dicarboxylic acid for redness-prone tone and blemish texture.", summaryDe: "Beruhigende Dicarbonsäure für ebenmäßigen Teint und verfeinerte Textur." },
  { id: "tranexamic-acid", nameEn: "Tranexamic Acid (TXA)", nameDe: "Tranexamsäure (TXA)", aliases: ["tranexamic", "tranexamic acid", "txa"], category: "brightener", photosensitizing: false, typicalConcentration: "2% – 5%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 30, summaryEn: "Tone-evening cosmetic brightener that layers smoothly with niacinamide and SPF.", summaryDe: "Ausgleichender Wirkstoff, der sanft mit Niacinamid und SPF harmoniert." },
  { id: "alpha-arbutin", nameEn: "Alpha Arbutin", nameDe: "Alpha-Arbutin", aliases: ["alpha arbutin", "arbutin"], category: "brightener", photosensitizing: false, typicalConcentration: "1% – 2%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Gentle tone-clarifying glycoside compatible with Vitamin C and niacinamide.", summaryDe: "Sanftes Glykosid für gleichmäßigen Teint, gut kombinierbar mit Vitamin C." },
  { id: "kojic-acid", nameEn: "Kojic Acid", nameDe: "Kojisäure", aliases: ["kojic acid", "kojic"], category: "brightener", photosensitizing: true, typicalConcentration: "1% – 2%", preferredTime: "PM", pHRange: "4.0 – 5.5", waitTimeSeconds: 60, summaryEn: "Potent tone-brightening active; always pair with AM broad-spectrum SPF.", summaryDe: "Intensiver Aufhellungswirkstoff; morgens stets mit hohem SPF kombinieren." },
  { id: "licorice-root", nameEn: "Licorice Root (Glabridin)", nameDe: "Süßholzwurzel (Glabridin)", aliases: ["licorice", "licorice root", "glabridin"], category: "brightener", photosensitizing: false, typicalConcentration: "0.5% – 2%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Soothing botanical brightener ideal for sensitive skin routines.", summaryDe: "Beruhigender Pflanzenextrakt für strahlenden, ausgeglichenen Teint." },
  { id: "acetyl-glucosamine", nameEn: "N-Acetyl Glucosamine (NAG)", nameDe: "N-Acetylglucosamin (NAG)", aliases: ["nag", "acetyl glucosamine"], category: "brightener", photosensitizing: false, typicalConcentration: "2% – 4%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 30, summaryEn: "Synergistic partner to niacinamide for luminous, smooth tone.", summaryDe: "Synergistischer Partner zu Niacinamid für ebenmäßigen Glow." },
  { id: "thiamidol", nameEn: "Isobutylamido Thiazolyl Resorcinol", nameDe: "Thiamidol", aliases: ["thiamidol", "resorcinol"], category: "brightener", photosensitizing: false, typicalConcentration: "0.1% – 0.2%", preferredTime: "AM/PM", pHRange: "5.0 – 6.0", waitTimeSeconds: 45, summaryEn: "Targeted dark-spot cosmetic active; keep within label application limits.", summaryDe: "Gezielter Pigment-Wirkstoff — Anwendungshäufigkeit laut Packung einhalten." },
  { id: "cysteamine", nameEn: "Cysteamine", nameDe: "Cysteamin", aliases: ["cysteamine"], category: "brightener", photosensitizing: false, typicalConcentration: "5%", preferredTime: "PM", pHRange: "5.0 – 6.0", waitTimeSeconds: 60, summaryEn: "Short-contact wash-off brightener kept separate from strong acids.", summaryDe: "Kurzzeit-Wash-off-Wirkstoff, getrennt von starken Säuren anwenden." },

  // Barrier & Soothing (12)
  { id: "ceramides", nameEn: "Ceramides (NP/AP/EOP)", nameDe: "Ceramide (NP/AP/EOP)", aliases: ["ceramide", "ceramides", "ceramide cream", "barrier cream"], category: "barrier", photosensitizing: false, typicalConcentration: "0.5% – 3%", preferredTime: "AM/PM", pHRange: "5.0 – 6.0", waitTimeSeconds: 30, summaryEn: "Essential skin-identical lipids anchoring Nights 3–4 Barrier Glaze Recovery.", summaryDe: "Hautidentische Lipide als Fundament der Barrier-Glaze-Erholungsnächte 3–4." },
  { id: "centella", nameEn: "Centella Asiatica (Cica)", nameDe: "Centella Asiatica (Cica)", aliases: ["centella", "cica", "madecassoside", "asiaticoside"], category: "barrier", photosensitizing: false, typicalConcentration: "1% – 5%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Calming botanical complex that visibly reduces post-active redness.", summaryDe: "Beruhigender Pflanzenkomplex, der Rötungen nach Wirkstoffabenden mildert." },
  { id: "panthenol", nameEn: "Panthenol (Pro-Vitamin B5)", nameDe: "Panthenol (Provitamin B5)", aliases: ["panthenol", "vitamin b5", "d-panthenol", "b5"], category: "barrier", photosensitizing: false, typicalConcentration: "2% – 5%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Deeply soothing humectant-barrier hero for recovery and retinoid buffering.", summaryDe: "Beruhigender Feuchtigkeits- und Barriere-Helfer zum Puffern von Retinoiden." },
  { id: "squalane", nameEn: "Squalane", nameDe: "Squalan", aliases: ["squalane"], category: "barrier", photosensitizing: false, typicalConcentration: "5% – 100%", preferredTime: "AM/PM", pHRange: "N/A", waitTimeSeconds: 30, summaryEn: "Weightless biomimetic emollient sealing glass-skin hydration.", summaryDe: "Federleichtes biomimetisches Lipid zum Versiegeln von Glass-Skin-Feuchtigkeit." },
  { id: "ectoin", nameEn: "Ectoin", nameDe: "Ectoin", aliases: ["ectoin"], category: "barrier", photosensitizing: false, typicalConcentration: "0.5% – 2%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 30, summaryEn: "Extremolyte moisture shield protecting reactive barriers.", summaryDe: "Extremolyt-Schutzschild zur Stabilisierung reaktiver Hautbarrieren." },
  { id: "allantoin", nameEn: "Allantoin", nameDe: "Allantoin", aliases: ["allantoin"], category: "barrier", photosensitizing: false, typicalConcentration: "0.2% – 1%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Gentle skin-softening calming agent compatible with all actives.", summaryDe: "Sanfter, hautberuhigender Wirkstoff — mit allen Formeln kombinierbar." },
  { id: "bisabolol", nameEn: "Alpha-Bisabolol", nameDe: "Alpha-Bisabolol", aliases: ["bisabolol"], category: "barrier", photosensitizing: false, typicalConcentration: "0.2% – 1%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Chamomile-derived soothing molecule ideal for active-night comfort.", summaryDe: "Beruhigendes Kamillen-Molekül für angenehme Wirkstoffabende." },
  { id: "beta-glucan", nameEn: "Beta-Glucan", nameDe: "Beta-Glucan", aliases: ["beta glucan", "beta-glucan"], category: "barrier", photosensitizing: false, typicalConcentration: "0.5% – 2%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Plumping polysaccharide offering deep hydration and barrier calm.", summaryDe: "Aufpolsterndes Polysaccharid für tiefe Feuchtigkeit und Beruhigung." },
  { id: "colloidal-oat", nameEn: "Colloidal Oatmeal", nameDe: "Kolloidales Hafermehl", aliases: ["oat", "colloidal oat", "avena sativa"], category: "barrier", photosensitizing: false, typicalConcentration: "1% – 3%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Barrier-comforting lipid & beta-glucan rich soothing ingredient.", summaryDe: "Barriere-stärkender, beruhigender Haferkomplex für sensible Haut." },
  { id: "cholesterol", nameEn: "Cholesterol & Fatty Acids", nameDe: "Cholesterin & Fettsäuren", aliases: ["cholesterol", "fatty acids", "linoleic acid"], category: "barrier", photosensitizing: false, typicalConcentration: "1% – 3%", preferredTime: "PM", pHRange: "5.0 – 6.0", waitTimeSeconds: 30, summaryEn: "Completes the 3:1:1 barrier lipid ratio alongside ceramides.", summaryDe: "Vervollständigt das 3:1:1-Lipidverhältnis zusammen mit Ceramiden." },
  { id: "mugwort", nameEn: "Mugwort (Artemisia)", nameDe: "Beifuß (Artemisia)", aliases: ["mugwort", "artemisia"], category: "barrier", photosensitizing: false, typicalConcentration: "5% – 100%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "K-beauty calming essence for soothing redness and tension.", summaryDe: "Beruhigende K-Beauty-Essenz zur Milderung von Rötungen." },
  { id: "zinc-pca", nameEn: "Zinc PCA", nameDe: "Zink-PCA", aliases: ["zinc pca", "zinc"], category: "barrier", photosensitizing: false, typicalConcentration: "1%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Sebum-balancing mineral salt that pairs seamlessly with niacinamide.", summaryDe: "Talg-regulierendes Mineralsalz, das nahtlos mit Niacinamid harmoniert." },

  // Humectants (6)
  { id: "hyaluronic-acid", nameEn: "Hyaluronic Acid", nameDe: "Hyaluronsäure", aliases: ["hyaluronic", "hyaluronic acid", "sodium hyaluronate", "ha serum"], category: "humectant", photosensitizing: false, typicalConcentration: "0.5% – 2%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 20, summaryEn: "Multi-weight water binder for damp-skin glass glaze layering.", summaryDe: "Multi-molekularer Feuchtigkeitsbinder für feuchtes Glass-Glaze-Layering." },
  { id: "polyglutamic-acid", nameEn: "Polyglutamic Acid (PGA)", nameDe: "Polyglutaminsäure (PGA)", aliases: ["polyglutamic", "polyglutamic acid", "pga"], category: "humectant", photosensitizing: false, typicalConcentration: "1% – 3%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 25, summaryEn: "Surface film-forming humectant locking in serum glow.", summaryDe: "Filmbildender Feuchtigkeitsbinder, der den Serum-Glow versiegelt." },
  { id: "glycerin", nameEn: "Glycerin", nameDe: "Glycerin", aliases: ["glycerin", "glycerol"], category: "humectant", photosensitizing: false, typicalConcentration: "5% – 15%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 20, summaryEn: "Gold-standard humectant that strengthens moisture retention.", summaryDe: "Goldstandard-Feuchthaltemittel für geschmeidige, pralle Haut." },
  { id: "snail-mucin", nameEn: "Snail Secretion Filtrate", nameDe: "Schneckenschleim-Filtrat", aliases: ["snail mucin", "snail", "96 snail"], category: "humectant", photosensitizing: false, typicalConcentration: "92% – 96%", preferredTime: "AM/PM", pHRange: "5.5 – 6.5", waitTimeSeconds: 30, summaryEn: "Cushioning hydrating essence prized in glass-skin routines.", summaryDe: "Polsternde Feuchtigkeits-Essenz für den Glass-Skin-Effekt." },
  { id: "urea", nameEn: "Urea (5%)", nameDe: "Urea (5%)", aliases: ["urea", "5% urea", "10% urea"], category: "humectant", photosensitizing: false, typicalConcentration: "5% – 10%", preferredTime: "PM", pHRange: "5.5 – 6.5", waitTimeSeconds: 30, summaryEn: "Keratolytic-humectant moisturizer for rough, dry patches.", summaryDe: "Feuchtigkeitsbindender Glätter für trockene, raue Hautpartien." },
  { id: "tremella", nameEn: "Tremella Mushroom", nameDe: "Tremella-Pilz", aliases: ["tremella", "snow mushroom"], category: "humectant", photosensitizing: false, typicalConcentration: "0.5% – 2%", preferredTime: "AM/PM", pHRange: "5.0 – 7.0", waitTimeSeconds: 20, summaryEn: "Silky botanical humectant delivering bouncy hydration.", summaryDe: "Seidiger pflanzlicher Feuchtigkeitsbinder für pralle Haut." },

  // Antioxidants & Enzymes (7)
  { id: "ferulic-acid", nameEn: "Ferulic Acid", nameDe: "Ferulasäure", aliases: ["ferulic", "ferulic acid"], category: "antioxidant", photosensitizing: false, typicalConcentration: "0.5%", preferredTime: "AM", pHRange: "3.0 – 3.8", waitTimeSeconds: 30, summaryEn: "Photoprotective antioxidant that doubles Vitamin C + E stability.", summaryDe: "Antioxidans, das die Stabilität von Vitamin C + E deutlich erhöht." },
  { id: "vitamin-e", nameEn: "Vitamin E (Tocopherol)", nameDe: "Vitamin E (Tocopherol)", aliases: ["vitamin e", "tocopherol"], category: "antioxidant", photosensitizing: false, typicalConcentration: "0.5% – 1%", preferredTime: "AM/PM", pHRange: "N/A", waitTimeSeconds: 30, summaryEn: "Lipid-soluble antioxidant synergizing with L-Ascorbic Acid.", summaryDe: "Fettlösliches Antioxidans in perfekter Synergie mit L-Ascorbinsäure." },
  { id: "resveratrol", nameEn: "Resveratrol", nameDe: "Resveratrol", aliases: ["resveratrol"], category: "antioxidant", photosensitizing: false, typicalConcentration: "1% – 3%", preferredTime: "PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Potent polyphenol antioxidant for evening environmental recovery.", summaryDe: "Starkes Polyphenol-Antioxidans für abendliche Regeneration." },
  { id: "coenzyme-q10", nameEn: "Coenzyme Q10 (Ubiquinone)", nameDe: "Coenzym Q10 (Ubichinon)", aliases: ["coq10", "q10", "ubiquinone"], category: "antioxidant", photosensitizing: false, typicalConcentration: "0.1% – 1%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Energizing lipid antioxidant compatible with peptides and SPF.", summaryDe: "Belebendes Lipid-Antioxidans, gut verträglich mit Peptiden und SPF." },
  { id: "green-tea", nameEn: "Green Tea (EGCG)", nameDe: "Grüner Tee (EGCG)", aliases: ["green tea", "egcg", "camellia sinensis"], category: "antioxidant", photosensitizing: false, typicalConcentration: "1% – 5%", preferredTime: "AM/PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 30, summaryEn: "Calming polyphenol reducing shine and supporting morning SPF.", summaryDe: "Beruhigendes Polyphenol zur Unterstützung des morgendlichen SPF." },
  { id: "papain-bromelain", nameEn: "Fruit Enzymes (Papain / Bromelain)", nameDe: "Fruchtenzyme (Papain / Bromelain)", aliases: ["enzyme", "papain", "bromelain", "pumpkin enzyme"], category: "enzyme", photosensitizing: false, typicalConcentration: "1% – 5%", preferredTime: "PM", pHRange: "5.0 – 6.5", waitTimeSeconds: 60, summaryEn: "Gentle enzymatic surface polish; avoid stacking with strong acids.", summaryDe: "Sanftes Enzym-Peeling — nicht direkt mit starken Säuren kombinieren." },
  { id: "caffeine", nameEn: "Caffeine", nameDe: "Koffein", aliases: ["caffeine", "5% caffeine"], category: "antioxidant", photosensitizing: false, typicalConcentration: "3% – 5%", preferredTime: "AM", pHRange: "5.0 – 6.5", waitTimeSeconds: 20, summaryEn: "De-puffing morning eye & contour antioxidant.", summaryDe: "Abschwellendes Morgen-Antioxidans für die Augenpartie." },

  // SPF (1)
  { id: "spf-50", nameEn: "Broad-Spectrum SPF 50", nameDe: "Breitband-SPF 50", aliases: ["spf", "spf 50", "spf 30", "sunscreen", "uv fluid", "sonnenschutz"], category: "spf", photosensitizing: false, typicalConcentration: "SPF 50 PA++++", preferredTime: "AM", pHRange: "5.5 – 7.0", waitTimeSeconds: 60, summaryEn: "Non-negotiable final AM glaze protecting all active investments.", summaryDe: "Unverzichtbarer morgendlicher Abschluss zum Schutz aller Wirkstoffe." },
];

export const ACTIVE_BY_ID: Record<string, SkincareActive> = Object.fromEntries(
  SKINCARE_ACTIVES.map((a) => [a.id, a])
);

export function makePairSlug(idA: string, idB: string): string {
  const [first, second] = [idA, idB].sort();
  return `${first}-and-${second}`;
}

// Explicit high-signal pairwise rules
interface ExplicitRule {
  a: string;
  b: string;
  severity: InteractionSeverity;
  titleEn: string;
  titleDe: string;
  reasonEn: string;
  reasonDe: string;
  waitTipEn: string;
  waitTipDe: string;
  scheduleFixEn: string;
  scheduleFixDe: string;
}

const EXPLICIT_RULES: ExplicitRule[] = [
  {
    a: "retinol",
    b: "glycolic-acid",
    severity: "clash",
    titleEn: "High-Irritation Exfoliation + Retinoid Clash",
    titleDe: "Reizungs-Konflikt: Peeling-Säure + Retinol",
    reasonEn: "Layering 7% Glycolic Acid (pH ~3.5) directly under Retinol accelerates epidermal turnover simultaneously, raising stinging, flaking, and moisture-barrier disruption risk.",
    reasonDe: "Glykolsäure (pH ~3,5) direkt unter Retinol verstärkt die Hauterneuerung doppelt und erhöht das Risiko für Brennen, Schuppung und Barrierestress.",
    waitTipEn: "Do not layer in the same evening. Separate onto alternate nights (Night 1 Glycolic, Night 2 Retinol).",
    waitTipDe: "Nicht am selben Abend layern. Auf getrennte Abende aufteilen (Nacht 1 Glykolsäure, Nacht 2 Retinol).",
    scheduleFixEn: "Assign Glycolic Acid to Night 1 (Exfoliation) and Retinol to Night 2 (Retinoid), followed by Nights 3–4 Ceramide Glaze Recovery.",
    scheduleFixDe: "Glykolsäure auf Nacht 1 (Peeling) und Retinol auf Nacht 2 (Retinoid) legen, gefolgt von Nächten 3–4 Ceramid-Erholung.",
  },
  {
    a: "retinal",
    b: "glycolic-acid",
    severity: "clash",
    titleEn: "Retinal + Glycolic Acid Barrier Clash",
    titleDe: "Barriere-Konflikt: Retinal + Glykolsäure",
    reasonEn: "Retinaldehyde converts faster than retinol; combining it with low-pH Glycolic Acid compounds barrier sensitivity and dryness.",
    reasonDe: "Retinaldehyd wirkt direkter als Retinol; zusammen mit saurer Glykolsäure drohen Rötungen und Trockenheit.",
    waitTipEn: "Separate onto distinct evenings with at least 24 hours between applications.",
    waitTipDe: "Auf unterschiedliche Abende mit mindestens 24 Stunden Abstand trennen.",
    scheduleFixEn: "Move Glycolic Acid to Night 1 and Retinal to Night 2 inside a 4-night skin cycle.",
    scheduleFixDe: "Glykolsäure auf Nacht 1 und Retinal auf Nacht 2 im 4-Nächte-Zyklus platzieren.",
  },
  {
    a: "vitamin-c",
    b: "copper-peptides",
    severity: "clash",
    titleEn: "pH & Chelation Clash: L-Ascorbic Acid + Copper Peptides",
    titleDe: "pH- & Chelat-Konflikt: Vitamin C + Kupferpeptide",
    reasonEn: "Low-pH L-Ascorbic Acid (pH 2.5–3.5) can oxidize in the presence of copper ions and destabilize GHK-Cu peptide bonds, blunting both formulas.",
    reasonDe: "Saures Vitamin C (pH 2,5–3,5) kann durch Kupferionen oxidieren und gleichzeitig die GHK-Cu-Peptidbindungen destabilisieren.",
    waitTipEn: "Split into AM vs. PM routines rather than stacking in one session.",
    waitTipDe: "Sauber in Morgen- und Abendroutine trennen statt direkt zu kombinieren.",
    scheduleFixEn: "Keep L-Ascorbic Acid in your AM routine under SPF 50 and place Copper Peptides on PM Recovery Nights.",
    scheduleFixDe: "L-Ascorbinsäure morgens unter SPF 50 nutzen und Kupferpeptide in die abendliche Erholung legen.",
  },
  {
    a: "benzoyl-peroxide",
    b: "tretinoin",
    severity: "clash",
    titleEn: "Oxidation Clash: Benzoyl Peroxide + Tretinoin",
    titleDe: "Oxidations-Konflikt: Benzoylperoxid + Tretinoin",
    reasonEn: "Benzoyl Peroxide directly oxidizes standard Tretinoin on contact while compounding dryness and peeling.",
    reasonDe: "Benzoylperoxid oxidiert klassisches Tretinoin direkt bei Kontakt und verstärkt Trockenheit sowie Schuppung.",
    waitTipEn: "Use Benzoyl Peroxide as an AM short-contact wash and keep Tretinoin strictly in your PM routine.",
    waitTipDe: "Benzoylperoxid morgens als kurzen Wash nutzen und Tretinoin strikt abends anwenden.",
    scheduleFixEn: "Split cleanly: AM Benzoyl Peroxide wash + SPF 50; PM Tretinoin buffered with Ceramides.",
    scheduleFixDe: "Klar trennen: Morgens Benzoylperoxid-Wash + SPF 50; abends Tretinoin gepuffert mit Ceramiden.",
  },
  {
    a: "benzoyl-peroxide",
    b: "retinol",
    severity: "clash",
    titleEn: "Oxidation Clash: Benzoyl Peroxide + Retinol",
    titleDe: "Oxidations-Konflikt: Benzoylperoxid + Retinol",
    reasonEn: "Benzoyl Peroxide degrades cosmetic Retinol molecules and amplifies surface dehydration.",
    reasonDe: "Benzoylperoxid baut Retinol-Moleküle ab und verstärkt oberflächlichen Feuchtigkeitsverlust.",
    waitTipEn: "Keep Benzoyl Peroxide in the AM routine and Retinol exclusively in PM Night 2.",
    waitTipDe: "Benzoylperoxid morgens anwenden und Retinol ausschließlich auf Abend-Nacht 2 legen.",
    scheduleFixEn: "Move Benzoyl Peroxide to AM cleansing and reserve Retinol for PM Night 2.",
    scheduleFixDe: "Benzoylperoxid in die Morgenreinigung verschieben und Retinol für Nacht 2 reservieren.",
  },
  {
    a: "salicylic-acid",
    b: "niacinamide",
    severity: "synergy",
    titleEn: "Pore-Clarity Synergy: Salicylic Acid + Niacinamide",
    titleDe: "Poren-Synergie: Salicylsäure + Niacinamid",
    reasonEn: "Oil-soluble Salicylic Acid clears pore congestion while Niacinamide calms redness, regulates shine, and reinforces barrier lipids.",
    reasonDe: "Fettlösliche Salicylsäure klärt die Poren, während Niacinamid Rötungen beruhigt und die Barriere stärkt.",
    waitTipEn: "Apply Salicylic Acid first, wait 60 seconds for dry-down, then layer Niacinamide.",
    waitTipDe: "Zuerst Salicylsäure auftragen, 60 Sekunden einziehen lassen, dann Niacinamid layern.",
    scheduleFixEn: "Layer together on Night 1 (Exfoliation) with a 60-second absorb timer between steps.",
    scheduleFixDe: "Zusammen an Nacht 1 (Peeling) mit 60-Sekunden-Einziehtimer kombinieren.",
  },
  {
    a: "retinol",
    b: "niacinamide",
    severity: "synergy",
    titleEn: "Barrier-Buffer Synergy: Retinol + Niacinamide",
    titleDe: "Barriere-Synergie: Retinol + Niacinamid",
    reasonEn: "Niacinamide boosts natural ceramide synthesis and cushions the skin barrier, making Retinol noticeably more comfortable.",
    reasonDe: "Niacinamid unterstützt die Ceramid-Synthese und macht Retinol deutlich verträglicher.",
    waitTipEn: "Apply Niacinamide serum first, wait 30–60 seconds until dry, then apply a pea-size amount of Retinol.",
    waitTipDe: "Niacinamid zuerst auftragen, 30–60 Sekunden trocknen lassen, dann eine erbsengroße Menge Retinol.",
    scheduleFixEn: "Pair on Night 2 (Retinoid) with Niacinamide as the soothing pre-retinoid buffer.",
    scheduleFixDe: "An Nacht 2 (Retinoid) mit Niacinamid als beruhigendem Puffer kombinieren.",
  },
  {
    a: "vitamin-c",
    b: "ferulic-acid",
    severity: "synergy",
    titleEn: "Photoprotection Synergy: Vitamin C + Ferulic Acid",
    titleDe: "Antioxidans-Synergie: Vitamin C + Ferulasäure",
    reasonEn: "Ferulic Acid stabilizes pure L-Ascorbic Acid and significantly boosts daytime antioxidant defense beneath sunscreen.",
    reasonDe: "Ferulasäure stabilisiert reine L-Ascorbinsäure und stärkt den antioxidativen Tagesschutz unter SPF.",
    waitTipEn: "Layer together in the AM before moisturizer and Broad-Spectrum SPF 50.",
    waitTipDe: "Morgens zusammen vor Feuchtigkeitspflege und Breitband-SPF 50 anwenden.",
    scheduleFixEn: "Anchor your AM Glaze routine with Vitamin C + Ferulic Acid followed by SPF 50.",
    scheduleFixDe: "Morgens als Basis unter SPF 50 einsetzen.",
  },
  {
    a: "vitamin-c",
    b: "spf-50",
    severity: "synergy",
    titleEn: "Gold-Standard AM Pair: Vitamin C + SPF 50",
    titleDe: "Goldstandard am Morgen: Vitamin C + SPF 50",
    reasonEn: "Vitamin C neutralizes free radicals that slip past UV filters, turning your morning SPF into a higher-resilience shield.",
    reasonDe: "Vitamin C neutralisiert freie Radikale unter dem UV-Filter und verstärkt den täglichen Schutz.",
    waitTipEn: "Let Vitamin C absorb for 60 seconds, then apply two finger-lengths of SPF 50.",
    waitTipDe: "Vitamin C 60 Sekunden einziehen lassen, danach zwei Fingerlängen SPF 50 auftragen.",
    scheduleFixEn: "Run every morning regardless of which PM skin-cycle night you are on.",
    scheduleFixDe: "Jeden Morgen unabhängig vom abendlichen Skin-Cycling anwenden.",
  },
];

export function evaluateActivePair(idA: string, idB: string): ActiveInteraction {
  const activeA = ACTIVE_BY_ID[idA] ?? SKINCARE_ACTIVES[0];
  const activeB = ACTIVE_BY_ID[idB] ?? SKINCARE_ACTIVES[1];
  const slug = makePairSlug(activeA.id, activeB.id);

  if (activeA.id === activeB.id) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: "caution",
      titleEn: `Avoid Double-Stacking ${activeA.nameEn}`,
      titleDe: `Doppel-Layering vermeiden: ${activeA.nameDe}`,
      reasonEn: `Using two separate products with ${activeA.nameEn} in one routine increases cumulative concentration without extra cosmetic benefit.`,
      reasonDe: `Zwei separate Produkte mit ${activeA.nameDe} in einer Routine erhöhen die Gesamtkonzentration ohne Zusatznutzen.`,
      waitTipEn: "Keep only your favorite formula active and archive the duplicate on your vanity shelf.",
      waitTipDe: "Nur deine Lieblingsformel aktiv halten und das Duplikat im Schrank pausieren.",
      scheduleFixEn: `Choose one ${activeA.nameEn} product per session to prevent over-layering.`,
      scheduleFixDe: `Maximal ein ${activeA.nameDe}-Produkt pro Anwendung nutzen.`,
      slug,
    };
  }

  const explicit = EXPLICIT_RULES.find(
    (r) => (r.a === activeA.id && r.b === activeB.id) || (r.a === activeB.id && r.b === activeA.id)
  );
  if (explicit) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: explicit.severity,
      titleEn: explicit.titleEn,
      titleDe: explicit.titleDe,
      reasonEn: explicit.reasonEn,
      reasonDe: explicit.reasonDe,
      waitTipEn: explicit.waitTipEn,
      waitTipDe: explicit.waitTipDe,
      scheduleFixEn: explicit.scheduleFixEn,
      scheduleFixDe: explicit.scheduleFixDe,
      slug,
    };
  }

  const cats = new Set<ActiveCategory>([activeA.category, activeB.category]);
  const has = (c: ActiveCategory) => cats.has(c);

  // Category-level deterministic graph rules
  if (has("retinoid") && (has("aha") || has("bha"))) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: "clash",
      titleEn: `Exfoliating Acid + Retinoid Clash (${activeA.nameEn} + ${activeB.nameEn})`,
      titleDe: `Säure + Retinoid Konflikt (${activeA.nameDe} + ${activeB.nameDe})`,
      reasonEn: "Stacking direct exfoliating acids with retinoids in the same PM session compromises barrier comfort and triggers flaking.",
      reasonDe: "Direkte Peeling-Säuren zusammen mit Retinoiden am selben Abend belasten die Hautbarriere unnötig.",
      waitTipEn: "Do not layer together. Alternate nights inside a 4-night skin cycle.",
      waitTipDe: "Nicht gemeinsam auftragen. Im 4-Nächte-Skin-Cycling abwechseln.",
      scheduleFixEn: "Place the exfoliating acid on Night 1 and the retinoid on Night 2, followed by two Barrier Glaze nights.",
      scheduleFixDe: "Peeling-Säure auf Nacht 1 und Retinoid auf Nacht 2 legen, gefolgt von zwei Barriere-Nächten.",
      slug,
    };
  }

  if (has("benzoyl_peroxide") && (has("retinoid") || has("vitamin_c_pure") || has("aha") || has("bha"))) {
    const isAdapalene = activeA.id === "adapalene" || activeB.id === "adapalene";
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: isAdapalene ? "caution" : "clash",
      titleEn: isAdapalene
        ? `Dryness Caution: ${activeA.nameEn} + ${activeB.nameEn}`
        : `Oxidation & Irritation Clash: ${activeA.nameEn} + ${activeB.nameEn}`,
      titleDe: isAdapalene
        ? `Trockenheits-Hinweis: ${activeA.nameDe} + ${activeB.nameDe}`
        : `Oxidations- & Reizungskonflikt: ${activeA.nameDe} + ${activeB.nameDe}`,
      reasonEn: isAdapalene
        ? "Adapalene is chemically stable with Benzoyl Peroxide, but stacking both without ceramide buffering causes noticeable dryness."
        : "Benzoyl Peroxide can oxidize delicate actives on contact and strongly amplifies surface dryness.",
      reasonDe: isAdapalene
        ? "Adapalen ist chemisch stabil gegenüber Benzoylperoxid, doch gemeinsames Layering trocknet stark aus."
        : "Benzoylperoxid kann empfindliche Wirkstoffe oxidieren und trocknet die Hautoberfläche stark aus.",
      waitTipEn: "Keep Benzoyl Peroxide in the AM (or short-contact wash) and move the partner active to PM.",
      waitTipDe: "Benzoylperoxid morgens (oder als kurzen Wash) anwenden und den Partner-Wirkstoff abends nutzen.",
      scheduleFixEn: "Separate into AM vs. PM routines and add a ceramide moisturizer buffer.",
      scheduleFixDe: "In Morgen- und Abendroutine trennen und mit einer Ceramid-Pflege abpuffern.",
      slug,
    };
  }

  if (has("copper_peptide") && (has("vitamin_c_pure") || has("aha") || has("bha") || has("azelaic"))) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: "clash",
      titleEn: `pH Incompatibility: ${activeA.nameEn} + ${activeB.nameEn}`,
      titleDe: `pH-Unverträglichkeit: ${activeA.nameDe} + ${activeB.nameDe}`,
      reasonEn: "Copper Peptides prefer neutral pH (5.5–7.0). Layering with low-pH acids or L-Ascorbic Acid destabilizes the copper-peptide complex.",
      reasonDe: "Kupferpeptide benötigen einen neutralen pH (5,5–7,0). Niedrige pH-Werte destabilisieren den Peptidkomplex.",
      waitTipEn: "Keep acids or Vitamin C in one routine window and Copper Peptides in the opposite AM/PM window.",
      waitTipDe: "Säuren oder Vitamin C in ein Zeitfenster legen und Kupferpeptide ins gegenüberliegende AM/PM-Fenster.",
      scheduleFixEn: "Use Copper Peptides on PM Recovery Nights (Nights 3–4) away from acidic steps.",
      scheduleFixDe: "Kupferpeptide an den Erholungsabenden (Nacht 3–4) getrennt von Säuren anwenden.",
      slug,
    };
  }

  if (
    (activeA.category === "aha" && activeB.category === "aha") ||
    (activeA.category === "bha" && activeB.category === "bha") ||
    (has("aha") && has("bha")) ||
    (has("aha") && has("enzyme"))
  ) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: "caution",
      titleEn: `Over-Exfoliation Caution: ${activeA.nameEn} + ${activeB.nameEn}`,
      titleDe: `Überpeeling-Hinweis: ${activeA.nameDe} + ${activeB.nameDe}`,
      reasonEn: "Stacking two separate exfoliating formulas in one session risks tight, shiny over-exfoliation unless specifically pre-formulated in one bottle.",
      reasonDe: "Zwei separate Peelings in einer Sitzung erhöhen das Risiko für Überpeeling und Spannungsgefühl.",
      waitTipEn: "Pick one exfoliant per Night 1 session, or alternate weekly.",
      waitTipDe: "Pro Peeling-Abend (Nacht 1) nur einen Exfoliator wählen oder wöchentlich wechseln.",
      scheduleFixEn: "Keep one exfoliant on Night 1 and rotate the second into the following week's cycle.",
      scheduleFixDe: "Einen Exfoliator auf Nacht 1 legen und den zweiten in den nächsten Wochenzyklus rotieren.",
      slug,
    };
  }

  if (has("vitamin_c_pure") && (has("retinoid") || has("aha") || has("bha"))) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: "caution",
      titleEn: `AM / PM Split Recommended: ${activeA.nameEn} + ${activeB.nameEn}`,
      titleDe: `AM/PM-Trennung empfohlen: ${activeA.nameDe} + ${activeB.nameDe}`,
      reasonEn: "Pure L-Ascorbic Acid works at a low pH (~3.0) and shines brightest in the morning, whereas retinoids and strong acids perform best at night.",
      reasonDe: "Reines Vitamin C wirkt bei niedrigem pH am besten morgens, während Retinoide und starke Säuren abends glänzen.",
      waitTipEn: "Apply L-Ascorbic Acid in your AM routine under SPF 50 and save the partner active for PM.",
      waitTipDe: "L-Ascorbinsäure morgens unter SPF 50 auftragen und den Partner abends anwenden.",
      scheduleFixEn: "Assign Vitamin C to AM daily and schedule the partner active on its dedicated PM cycle night.",
      scheduleFixDe: "Vitamin C täglich morgens und den Partner am vorgesehenen Abend im Zyklus einplanen.",
      slug,
    };
  }

  if (has("retinoid") && (has("copper_peptide") || has("azelaic"))) {
    return {
      activeA: activeA.id,
      activeB: activeB.id,
      severity: "caution",
      titleEn: `Sensitive Layering Caution: ${activeA.nameEn} + ${activeB.nameEn}`,
      titleDe: `Sensibles Layering: ${activeA.nameDe} + ${activeB.nameDe}`,
      reasonEn: "Both actives are effective individually, but stacking them on reactive skin can trigger tingling or pilling.",
      reasonDe: "Beide Wirkstoffe sind einzeln stark, können aber auf sensibler Haut zusammen Kribbeln auslösen.",
      waitTipEn: "Wait 90 seconds between layers on resilient skin, or split AM vs. PM on sensitive skin.",
      waitTipDe: "Bei robuster Haut 90 Sekunden warten, bei sensibler Haut sauber in AM und PM trennen.",
      scheduleFixEn: "Move the gentler partner to AM or Recovery Nights 3–4 for calm barrier pacing.",
      scheduleFixDe: "Den sanfteren Wirkstoff auf morgens oder Erholungsnächte 3–4 verlegen.",
      slug,
    };
  }

  // Default: Synergy
  return {
    activeA: activeA.id,
    activeB: activeB.id,
    severity: "synergy",
    titleEn: `Barrier-Friendly Synergy: ${activeA.nameEn} + ${activeB.nameEn}`,
    titleDe: `Barriere-freundliche Synergie: ${activeA.nameDe} + ${activeB.nameDe}`,
    reasonEn: `${activeA.nameEn} and ${activeB.nameEn} complement each other cleanly without pH disruption or cumulative barrier overload.`,
    reasonDe: `${activeA.nameDe} und ${activeB.nameDe} ergänzen sich harmonisch ohne pH-Störung oder Barriere-Überlastung.`,
    waitTipEn: "Apply the thinner watery serum first, wait 30–60 seconds, then seal with the richer layer.",
    waitTipDe: "Zuerst die leichtere Textur auftragen, 30–60 Sekunden warten, dann mit der reichhaltigeren Schicht versiegeln.",
    scheduleFixEn: "Safe to layer in the same routine window — Mirrie sets an automatic 45s absorb timer between steps.",
    scheduleFixDe: "Sicher im selben Zeitfenster kombinierbar — Mirrie setzt automatisch einen 45s-Einziehtimer.",
    slug,
  };
}

export function detectDomainFromText(text: string, preferred?: BeautyDomain): BeautyDomain {
  if (preferred) return preferred;
  const lower = text.toLowerCase();
  const nailHits = ["biab", "gel nail", "cuticle", "led cure", "flash cure", "dehydrator", "apex", "builder gel", "nail prep", "top coat"].filter((k) => lower.includes(k)).length;
  const hairHits = ["wash day", "scalp oil", "clarifying", "bond builder", "protein mask", "heat protectant", "leave-in", "shampoo", "hair mask", "rosemary oil"].filter((k) => lower.includes(k)).length;
  if (nailHits >= 2) return "nails";
  if (hairHits >= 2) return "hair";
  return "skincare";
}

export function detectPlatformFromUrl(url?: string): "tiktok" | "instagram" | "youtube" | "paste" {
  if (!url) return "paste";
  const lower = url.toLowerCase();
  if (lower.includes("tiktok.com")) return "tiktok";
  if (lower.includes("instagram.com") || lower.includes("instagr.am")) return "instagram";
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube";
  return "paste";
}

function detectActivesInText(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const active of SKINCARE_ACTIVES) {
    if (
      lower.includes(active.id.replace(/-/g, " ")) ||
      active.aliases.some((alias) => lower.includes(alias.toLowerCase()))
    ) {
      found.push(active.id);
    }
  }
  return Array.from(new Set(found));
}

export function buildFourNightCycle(activeIds: string[], locale: "en" | "de" = "en"): NightCyclePlan[] {
  const exfoliants = activeIds.filter((id) => ["aha", "bha", "pha", "enzyme"].includes(ACTIVE_BY_ID[id]?.category ?? ""));
  const retinoids = activeIds.filter((id) => ACTIVE_BY_ID[id]?.category === "retinoid");
  const recovery = activeIds.filter((id) => ["barrier", "humectant", "peptide", "copper_peptide", "niacinamide"].includes(ACTIVE_BY_ID[id]?.category ?? ""));

  const exName = exfoliants[0] ? (locale === "de" ? ACTIVE_BY_ID[exfoliants[0]].nameDe : ACTIVE_BY_ID[exfoliants[0]].nameEn) : (locale === "de" ? "7% Glykolsäure Toner" : "7% Glycolic Acid Toner");
  const retName = retinoids[0] ? (locale === "de" ? ACTIVE_BY_ID[retinoids[0]].nameDe : ACTIVE_BY_ID[retinoids[0]].nameEn) : (locale === "de" ? "0.05% Retinal Serum" : "0.05% Retinal Serum");
  const recName = recovery[0] ? (locale === "de" ? ACTIVE_BY_ID[recovery[0]].nameDe : ACTIVE_BY_ID[recovery[0]].nameEn) : (locale === "de" ? "Ceramid + Panthenol Glaze" : "Ceramide + Panthenol Glaze");

  if (locale === "de") {
    return [
      {
        night: 1,
        label: "Nacht 1 · Peeling",
        focus: "Oberflächen-Glanz & Porenklärung",
        steps: ["Sanfter Gel-Cleanser", exName, "Feuchtigkeits-Essenz", "Ceramid-Creme"],
        accent: "specular",
      },
      {
        night: 2,
        label: "Nacht 2 · Retinoid",
        focus: "Zellerneuerung & Textur",
        steps: ["Sanfter Gel-Cleanser", "Niacinamid-Puffer (60s)", retName + " (90s)", "Ceramid-Abschluss"],
        accent: "peach",
      },
      {
        night: 3,
        label: "Nacht 3 · Barriere",
        focus: "Lipid-Auffüllung & Beruhigung",
        steps: ["Milchiger Cleanser", "Hyaluron auf feuchter Haut", recName, "Squalan-Versiegelung"],
        accent: "safe",
      },
      {
        night: 4,
        label: "Nacht 4 · Barriere",
        focus: "Tiefe Erholung & Glass-Finish",
        steps: ["Milchiger Cleanser", "Peptid- oder Cica-Serum", recName, "Regenerierender Nachtbalsam"],
        accent: "safe",
      },
    ];
  }

  return [
    {
      night: 1,
      label: "Night 1 · Exfoliation",
      focus: "Resurfacing & Pore Clarity",
      steps: ["Gentle Gel Cleanser", exName, "Hydrating Essence", "Ceramide Cream"],
      accent: "specular",
    },
    {
      night: 2,
      label: "Night 2 · Retinoid",
      focus: "Texture & Cellular Renewal",
      steps: ["Gentle Gel Cleanser", "Niacinamide Buffer (60s)", retName + " (90s)", "Ceramide Seal"],
      accent: "peach",
    },
    {
      night: 3,
      label: "Night 3 · Barrier Glaze",
      focus: "Lipid Replenishment & Calm",
      steps: ["Milky Cleanser", "Damp Hyaluronic Layer", recName, "Squalane Glaze Seal"],
      accent: "safe",
    },
    {
      night: 4,
      label: "Night 4 · Barrier Glaze",
      focus: "Deep Recovery & Glass Finish",
      steps: ["Milky Cleanser", "Peptide or Cica Serum", recName, "Overnight Recovery Balm"],
      accent: "safe",
    },
  ];
}

function extractHairRoutine(rawText: string, sourceUrl: string | undefined, platform: ExtractedRoutineResult["platform"], locale: "en" | "de"): ExtractedRoutineResult {
  const lower = rawText.toLowerCase();
  const steps: RoutineStep[] = [];
  const conflicts: RoutineConflict[] = [];

  const hasScalpOil = lower.includes("scalp oil") || lower.includes("rosemary") || lower.includes("pre-wash") || lower.includes("pre wash");
  const hasClarifying = lower.includes("clarifying") || lower.includes("detox shampoo") || lower.includes("scalp scrub");
  const hasBond = lower.includes("bond") || lower.includes("k18") || lower.includes("olaplex") || lower.includes("peptide mask");
  const hasProtein = lower.includes("protein") || lower.includes("keratin") || lower.includes("collagen mask");
  const hasMoisture = lower.includes("moisture mask") || lower.includes("hydrating mask") || lower.includes("gloss mask") || !hasProtein;
  const hasHeat = lower.includes("heat protectant") || lower.includes("blowout") || lower.includes("thermal");

  let order = 1;
  if (hasScalpOil || true) {
    steps.push({
      order: order++,
      name: locale === "de" ? "Pre-Wash Kopfhaut-Öl (Rosmarin & Squalan)" : "Pre-Wash Scalp Oil (Rosemary & Squalane)",
      productType: "Pre-Wash Oil",
      activeIds: ["squalane"],
      dosage: locale === "de" ? "2 Pipetten" : "2 droppers",
      waitSeconds: 600,
      timerLabel: "10:00",
      timeOfDay: "WASH",
      shelfMatched: true,
      notes: locale === "de" ? "Sanft 2 Min einmassieren, 10 Min vor der Wäsche wirken lassen." : "Massage 2 min, let sit 10 min before cleansing.",
    });
  }

  steps.push({
    order: order++,
    name: hasClarifying
      ? (locale === "de" ? "Klärungs-Shampoo (1. Wäsche) + Sanftes Shampoo" : "Clarifying Wash (1st) + Gentle Hydrating Wash")
      : (locale === "de" ? "Sanftes Sulfatfreies Glanz-Shampoo (Double Cleanse)" : "Gentle Sulfate-Free Gloss Shampoo (Double Cleanse)"),
    productType: hasClarifying ? "Clarifying Wash" : "Gentle Wash",
    activeIds: [],
    dosage: locale === "de" ? "Walnussgroß" : "Quarter-size",
    waitSeconds: 90,
    timerLabel: "01:30",
    timeOfDay: "WASH",
    shelfMatched: true,
    notes: locale === "de" ? "Nur auf der Kopfhaut aufschäumen, Längen sanft ausspülen." : "Focus lather on scalp only; let suds glide through lengths.",
  });

  if (hasBond || true) {
    steps.push({
      order: order++,
      name: locale === "de" ? "Peptid Bond-Builder Treatment" : "Peptide Bond-Builder Treatment",
      productType: "Bond Builder",
      activeIds: ["collagen-peptides"],
      concentration: "4 min wait",
      dosage: locale === "de" ? "2 Pumpstöße" : "2 pumps",
      waitSeconds: 240,
      timerLabel: "04:00",
      timeOfDay: "WASH",
      shelfMatched: false,
      notes: locale === "de" ? "Handtuchtrockenes Haar — 4 Minuten ohne Conditioner aktivieren lassen." : "Towel-dried hair — let activate 4 full minutes before layering.",
    });
  }

  if (hasProtein) {
    steps.push({
      order: order++,
      name: locale === "de" ? "Keratin- & Protein-Aufbaumaske" : "Keratin & Hydrolyzed Protein Mask",
      productType: "Protein Mask",
      activeIds: [],
      dosage: locale === "de" ? "Mittel bis Spitzen" : "Mid-lengths to ends",
      waitSeconds: 300,
      timerLabel: "05:00",
      timeOfDay: "WASH",
      shelfMatched: false,
      notes: locale === "de" ? "Maximal alle 2–3 Waschtage für Elastizität nutzen." : "Use every 2–3 wash days for bounce without stiffness.",
    });
  }

  if (hasMoisture) {
    steps.push({
      order: order++,
      name: locale === "de" ? "Glaze Feuchtigkeits- & Gloss-Maske" : "Glaze Moisture & Lamellar Gloss Mask",
      productType: "Moisture Mask",
      activeIds: ["panthenol"],
      dosage: locale === "de" ? "Großzügig in Längen" : "Generous through lengths",
      waitSeconds: 300,
      timerLabel: "05:00",
      timeOfDay: "WASH",
      shelfMatched: true,
      notes: locale === "de" ? "Mit grobzinkigem Kamm verteilen und kühl ausspülen." : "Detangle with wide-tooth comb and rinse cool for mirror shine.",
    });
  }

  steps.push({
    order: order++,
    name: hasHeat
      ? (locale === "de" ? "Leave-In Milch + 230°C Hitzeschutz" : "Leave-In Milk + 230°C Thermal Protectant")
      : (locale === "de" ? "Gewichtsloses Leave-In Serum & Kopfhaut-Tonikum" : "Weightless Leave-In Serum & Scalp Tonic"),
    productType: "Leave-In & Protect",
    activeIds: [],
    dosage: locale === "de" ? "3–4 Sprühstöße" : "3–4 mists",
    waitSeconds: 60,
    timerLabel: "01:00",
    timeOfDay: "WASH",
    shelfMatched: true,
    notes: locale === "de" ? "Vor dem Föhnen gleichmäßig in feuchte Längen einarbeiten." : "Mist evenly through damp lengths before any heat styling.",
  });

  if (hasBond && hasProtein) {
    conflicts.push({
      id: "hair-protein-overload",
      severity: "clash",
      title: locale === "de" ? "Protein-Overload erkannt (Bond-Builder + Keratin-Maske)" : "Protein Overload Clash (Bond Builder + Keratin Mask)",
      detail: locale === "de"
        ? "Bond-Builder und schwere Proteinmasken am selben Waschtag können die Haarfaser spröde wirken lassen."
        : "Stacking a concentrated bond builder with a heavy keratin protein mask in one wash can leave strands stiff and brittle.",
      affectedSteps: [3, 4],
      affectedActives: ["bond-builder", "protein-mask"],
      fixSummary: locale === "de"
        ? "Bond-Builder auf Waschtag 1 legen und die Proteinmaske durch eine reine Feuchtigkeitsmaske auf Waschtag 2 trennen."
        : "Run Bond Builder on Wash Day 1 and rotate Protein Mask to Wash Day 3, alternating with pure moisture.",
    });
  }

  if (hasClarifying && lower.includes("daily")) {
    conflicts.push({
      id: "hair-clarifying-frequency",
      severity: "caution",
      title: locale === "de" ? "Zu häufiges Klärungs-Shampoo" : "Clarifying Wash Overuse Caution",
      detail: locale === "de"
        ? "Tägliches Klärungs-Shampoo entzieht der Kopfhaut schützende Lipide."
        : "Clarifying surfactants used every wash strip protective scalp lipids.",
      affectedSteps: [2],
      affectedActives: ["clarifying-shampoo"],
      fixSummary: locale === "de" ? "Auf jeden 3.–4. Waschtag begrenzen." : "Limit clarifying wash to every 3rd–4th wash day.",
    });
  }

  const resolvedSchedule: NightCyclePlan[] = locale === "de"
    ? [
        { night: 1, label: "Waschtag 1 · Bond & Gloss", focus: "Strukturaufbau", steps: ["Pre-Wash Kopfhaut-Öl (10m)", "Sanftes Shampoo", "Bond-Builder (4m)", "Leave-In + Hitzeschutz"], accent: "peach" },
        { night: 2, label: "Waschtag 2 · Tiefen-Feuchtigkeit", focus: "Geschmeidigkeit", steps: ["Sanftes Shampoo", "Moisture Gloss Mask (5m)", "Kühl ausspülen", "Leichtes Spitzenöl"], accent: "safe" },
        { night: 3, label: "Waschtag 3 · Klärung & Reset", focus: "Kopfhaut-Balance", steps: ["Klärungs-Shampoo", "Kopfhaut-Serum", "Hydrierender Conditioner", "Thermal Mist"], accent: "specular" },
      ]
    : [
        { night: 1, label: "Wash Day 1 · Bond & Gloss", focus: "Fiber Repair", steps: ["Pre-Wash Scalp Oil (10m)", "Gentle Shampoo", "Bond Builder (4m)", "Leave-In + Heat Shield"], accent: "peach" },
        { night: 2, label: "Wash Day 2 · Pure Moisture", focus: "Mirror Slip", steps: ["Gentle Shampoo", "Lamellar Moisture Mask (5m)", "Cool Rinse", "Weightless End Oil"], accent: "safe" },
        { night: 3, label: "Wash Day 3 · Clarify & Reset", focus: "Scalp Balance", steps: ["Clarifying Shampoo", "Soothing Scalp Serum", "Hydrating Conditioner", "Thermal Protectant"], accent: "specular" },
      ];

  return {
    id: globalThis.crypto.randomUUID(),
    domain: "hair",
    platform,
    sourceUrl,
    title: locale === "de" ? "Glossy Hair Wash-Day Zyklus" : "Glossy Hair Wash-Day Cycle",
    cosmeticDisclaimer: locale === "de" ? COSMETIC_DISCLAIMER_DE : COSMETIC_DISCLAIMER_EN,
    steps,
    detectedActives: ["scalp-oil", "bond-builder", ...(hasProtein ? ["protein-mask"] : []), "moisture-mask"],
    conflicts,
    amSpfAlert: false,
    resolvedSchedule,
    shelfMatchCount: steps.filter((s) => s.shelfMatched).length,
    estimatedSavedEur: 94,
  };
}

function extractNailRoutine(rawText: string, sourceUrl: string | undefined, platform: ExtractedRoutineResult["platform"], locale: "en" | "de"): ExtractedRoutineResult {
  const lower = rawText.toLowerCase();
  const skipDehydrator = lower.includes("skip dehydrator") || lower.includes("no dehydrator");
  const shortCure = lower.includes("10s full") || lower.includes("30s biab") || lower.includes("uncured") || lower.includes("heavy file");

  const steps: RoutineStep[] = [
    {
      order: 1,
      name: locale === "de" ? "Trockene Nagelhaut-Prep & Sanftes Buffern (180 Grit)" : "Dry Cuticle Prep & Gentle Buff (180 Grit)",
      productType: "Prep",
      activeIds: [],
      dosage: locale === "de" ? "Sanfter Druck" : "Feather-light pressure",
      waitSeconds: 0,
      timeOfDay: "STUDIO",
      shelfMatched: true,
      notes: locale === "de" ? "Nur Glanz abnehmen — niemals die Naturnagelplatte dünn feilen." : "Remove surface shine only — never over-file the natural nail plate.",
    },
    {
      order: 2,
      name: locale === "de" ? "Nagel-Dehydrator + Säurefreier Primer" : "Nail Dehydrator + Acid-Free Primer",
      productType: "Adhesion",
      activeIds: [],
      dosage: locale === "de" ? "1 dünne Schicht" : "1 thin coat",
      waitSeconds: 30,
      timerLabel: "00:30",
      timeOfDay: "STUDIO",
      shelfMatched: true,
      notes: locale === "de" ? "30 Sekunden lufttrocknen lassen, Hautkontakt vermeiden." : "Air-dry 30 seconds; keep strictly off proximal skin folds.",
    },
    {
      order: 3,
      name: locale === "de" ? "Rubber Base Coat · LED Full Cure" : "Rubber Base Coat · LED Full Cure",
      productType: "Base Coat",
      activeIds: [],
      concentration: "60s LED",
      dosage: locale === "de" ? "Sehr dünne Schicht" : "Ultra-thin scrub layer",
      waitSeconds: 60,
      timerLabel: "01:00",
      timeOfDay: "STUDIO",
      shelfMatched: true,
      notes: locale === "de" ? "Vollständige 60s Aushärtung unter 48W UV/LED-Lampe." : "Full 60-second cure under 48W UV/LED lamp.",
    },
    {
      order: 4,
      name: locale === "de" ? "BIAB Builder Slip + Apex-Tropfen (10s Flash → 60s Full)" : "BIAB Builder Slip + Apex Bead (10s Flash → 60s Full)",
      productType: "BIAB Builder",
      activeIds: [],
      concentration: "10s + 60s LED",
      dosage: locale === "de" ? "1 Slip + 1 Apex-Perle" : "1 slip + 1 apex bead",
      waitSeconds: 70,
      timerLabel: "01:10",
      timeOfDay: "STUDIO",
      shelfMatched: false,
      notes: locale === "de" ? "Finger kurz kopfüber für glatten Apex halten, 10s Flash-Cure pro Finger, dann 60s komplett." : "Flip finger briefly to self-level apex, 10s flash-cure per nail, then 60s full cure.",
    },
    {
      order: 5,
      name: locale === "de" ? "No-Wipe Peach Glaze Top Coat · 60s LED" : "No-Wipe Peach Glaze Top Coat · 60s LED",
      productType: "Top Coat",
      activeIds: [],
      concentration: "60s LED",
      dosage: locale === "de" ? "Freie Kante ummanteln" : "Cap free edge",
      waitSeconds: 60,
      timerLabel: "01:00",
      timeOfDay: "STUDIO",
      shelfMatched: true,
      notes: locale === "de" ? "60s voll aushärten und 30s abkühlen lassen vor dem Öl." : "Full 60s cure and let cool 30s before oil for glassy finish.",
    },
    {
      order: 6,
      name: locale === "de" ? "Jojoba- & Vitamin-E-Nagelöl Recovery" : "Jojoba & Vitamin E Cuticle Oil Recovery",
      productType: "Recovery",
      activeIds: ["vitamin-e"],
      dosage: locale === "de" ? "1 Tropfen pro Nagel" : "1 drop per nail",
      waitSeconds: 30,
      timerLabel: "00:30",
      timeOfDay: "STUDIO",
      shelfMatched: true,
      notes: locale === "de" ? "In Nagelhaut und Seitenwälle einmassieren." : "Massage into cuticles and sidewalls to restore flexibility.",
    },
  ];

  const conflicts: RoutineConflict[] = [
    {
      id: "nail-cure-guardrail",
      severity: shortCure || skipDehydrator ? "clash" : "caution",
      title: locale === "de"
        ? "Aushärtungs- & Hautkontakt-Guardrail (Uncured Layer)"
        : "Uncured-Layer & Over-Filing Guardrail",
      detail: locale === "de"
        ? "Unvollständig ausgehärtete BIAB-Schichten oder Gel auf der Haut erhöhen das Sensibilisierungsrisiko. 10s Flash-Cure ersetzt niemals die volle 60s LED-Aushärtung."
        : "Under-cured BIAB layers or gel touching skin increase sensitization risk. A 10s flash-cure never replaces a full 60s LED cure.",
      affectedSteps: [1, 4],
      affectedActives: ["biab-cure", "cuticle-prep"],
      fixSummary: locale === "de"
        ? "Jede BIAB-Schicht nach 10s Flash-Cure zwingend volle 60s unter 48W LED aushärten und vor dem Aushärten Hautränder sauber reinigen."
        : "Follow every 10s flash-cure with a mandatory 60s full 48W LED cure and wipe skin margins cleanly before curing.",
    },
  ];

  const resolvedSchedule: NightCyclePlan[] = locale === "de"
    ? [
        { night: 1, label: "Tag 1 · BIAB Studio Set", focus: "Struktur & 60s Full Cure", steps: ["180-Grit Soft Prep", "Dehydrator + Primer (30s)", "Rubber Base (60s)", "BIAB Apex (10s+60s)", "Top Coat (60s)"], accent: "peach" },
        { night: 2, label: "Täglich · Nagelöl", focus: "Flexibilität & Glanz", steps: ["Jojoba Cuticle Oil (AM)", "Handcreme + SPF", "Cuticle Oil (PM)"], accent: "safe" },
        { night: 3, label: "Woche 3 · Sanftes Infill", focus: "Schutz der Naturnagelplatte", steps: ["Nur Farbschicht entfernen", "Dünne Basis belassen", "Frischer BIAB-Apex (60s)"], accent: "specular" },
      ]
    : [
        { night: 1, label: "Day 1 · BIAB Studio Set", focus: "Apex & 60s Full Cure", steps: ["180-Grit Soft Prep", "Dehydrator + Primer (30s)", "Rubber Base (60s)", "BIAB Apex (10s+60s)", "Top Coat (60s)"], accent: "peach" },
        { night: 2, label: "Daily · Cuticle Ritual", focus: "Flex & Shine", steps: ["Jojoba Cuticle Oil (AM)", "Hand SPF 50", "Cuticle Oil (PM)"], accent: "safe" },
        { night: 3, label: "Week 3 · Gentle Infill", focus: "Natural Plate Safety", steps: ["File down top color only", "Leave thin base shield", "Fresh BIAB Apex (60s)"], accent: "specular" },
      ];

  return {
    id: globalThis.crypto.randomUUID(),
    domain: "nails",
    platform,
    sourceUrl,
    title: locale === "de" ? "At-Home BIAB Gel-Nagel Studio Routine" : "At-Home BIAB Gel Nail Studio Routine",
    cosmeticDisclaimer: locale === "de" ? COSMETIC_DISCLAIMER_DE : COSMETIC_DISCLAIMER_EN,
    steps,
    detectedActives: ["dehydrator", "acid-free-primer", "biab-builder", "led-60s-cure", "cuticle-oil"],
    conflicts,
    amSpfAlert: false,
    resolvedSchedule,
    shelfMatchCount: steps.filter((s) => s.shelfMatched).length,
    estimatedSavedEur: 145,
  };
}

export function extractAndAnalyzeRoutine(input: {
  url?: string;
  rawCaptionOrInci?: string;
  preferredDomain?: BeautyDomain;
  existingShelfActives?: string[];
  locale?: "en" | "de";
}): ExtractedRoutineResult {
  const locale = input.locale ?? "en";
  const raw = [input.url ?? "", input.rawCaptionOrInci ?? ""].join(" ").trim();
  const platform = detectPlatformFromUrl(input.url);
  const domain = detectDomainFromText(raw, input.preferredDomain);

  if (domain === "hair") {
    return extractHairRoutine(raw, input.url, platform, locale);
  }
  if (domain === "nails") {
    return extractNailRoutine(raw, input.url, platform, locale);
  }

  let detected = detectActivesInText(raw);
  if (detected.length === 0) {
    // Default rich glass-skin viral breakdown when only a generic social URL is pasted
    detected = ["glycolic-acid", "niacinamide", "retinol", "hyaluronic-acid", "ceramides"];
  }

  const shelfSet = new Set((input.existingShelfActives ?? ["niacinamide", "hyaluronic-acid", "ceramides"]).map((s) => s.toLowerCase()));

  // Build ordered skincare steps: Cleanser -> Exfoliant/Acid -> Hydrator/Buffer -> Primary Active -> Moisturizer -> SPF
  const steps: RoutineStep[] = [
    {
      order: 1,
      name: locale === "de" ? "Sanfter pH-neutraler Gel-Cleanser" : "Gentle pH-Balanced Gel Cleanser",
      productType: "Cleanser",
      activeIds: ["glycerin"],
      dosage: locale === "de" ? "1 Pumpstoß · 60s" : "1 pump · 60s",
      waitSeconds: 30,
      timerLabel: "00:30",
      timeOfDay: "PM",
      shelfMatched: true,
      notes: locale === "de" ? "Lauwarm abspülen und sanft trocken tupfen." : "Rinse lukewarm and pat skin damp-dry.",
    },
  ];

  const categoryOrder: Record<ActiveCategory, number> = {
    aha: 2,
    bha: 2,
    pha: 2,
    enzyme: 2,
    benzoyl_peroxide: 2,
    vitamin_c_pure: 3,
    vitamin_c_derivative: 3,
    humectant: 4,
    niacinamide: 5,
    brightener: 5,
    azelaic: 5,
    copper_peptide: 5,
    peptide: 5,
    antioxidant: 5,
    retinoid: 6,
    barrier: 7,
    spf: 8,
  };

  const sortedActives = [...detected].sort(
    (a, b) => (categoryOrder[ACTIVE_BY_ID[a]?.category ?? "barrier"] ?? 5) - (categoryOrder[ACTIVE_BY_ID[b]?.category ?? "barrier"] ?? 5)
  );

  for (const activeId of sortedActives) {
    const active = ACTIVE_BY_ID[activeId];
    if (!active) continue;
    const isMatched = shelfSet.has(active.id);
    const stepNum = steps.length + 1;
    steps.push({
      order: stepNum,
      name: locale === "de" ? active.nameDe : active.nameEn,
      productType: active.category.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()),
      activeIds: [active.id],
      concentration: active.typicalConcentration,
      dosage:
        active.category === "retinoid"
          ? (locale === "de" ? "Erbsengroß" : "Pea-size")
          : active.category === "spf"
          ? (locale === "de" ? "2 Fingerlängen" : "2 finger-lengths")
          : (locale === "de" ? "2–3 Tropfen" : "2–3 drops"),
      waitSeconds: active.waitTimeSeconds,
      timerLabel: active.waitTimeSeconds >= 60
        ? `0${Math.floor(active.waitTimeSeconds / 60)}:${String(active.waitTimeSeconds % 60).padStart(2, "0")}`
        : `00:${String(active.waitTimeSeconds).padStart(2, "0")}`,
      timeOfDay: active.preferredTime === "AM" ? "AM" : "PM",
      shelfMatched: isMatched,
      notes: locale === "de" ? active.summaryDe : active.summaryEn,
    });
  }

  // Evaluate pairwise conflicts
  const conflicts: RoutineConflict[] = [];
  for (let i = 0; i < sortedActives.length; i++) {
    for (let j = i + 1; j < sortedActives.length; j++) {
      const a = sortedActives[i];
      const b = sortedActives[j];
      const interaction = evaluateActivePair(a, b);
      if (interaction.severity === "clash" || interaction.severity === "caution") {
        const stepA = steps.find((s) => s.activeIds.includes(a))?.order ?? 2;
        const stepB = steps.find((s) => s.activeIds.includes(b))?.order ?? 3;
        conflicts.push({
          id: `${a}__${b}`,
          severity: interaction.severity,
          title: locale === "de" ? interaction.titleDe : interaction.titleEn,
          detail: locale === "de" ? interaction.reasonDe : interaction.reasonEn,
          affectedSteps: [stepA, stepB],
          affectedActives: [a, b],
          fixSummary: locale === "de" ? interaction.scheduleFixDe : interaction.scheduleFixEn,
        });
      }
    }
  }

  const hasPhotosensitizing = sortedActives.some((id) => ACTIVE_BY_ID[id]?.photosensitizing);
  const hasSpf = sortedActives.includes("spf-50");
  const amSpfAlert = hasPhotosensitizing && !hasSpf;

  const amSpfMessage = amSpfAlert
    ? locale === "de"
      ? "Photosensibilisierende Wirkstoffe erkannt — morgens zwingend Breitband-SPF 50 hinzufügen."
      : "Photosensitizing actives detected — add Broad-Spectrum SPF 50 every morning to protect your barrier."
    : undefined;

  const resolvedSchedule = buildFourNightCycle(sortedActives, locale);
  const shelfMatchCount = steps.filter((s) => s.shelfMatched).length;

  return {
    id: globalThis.crypto.randomUUID(),
    domain: "skincare",
    platform,
    sourceUrl: input.url,
    title:
      conflicts.length > 0
        ? locale === "de"
          ? "Glass-Skin PM Routine (Konflikt erkannt)"
          : "Glass-Skin PM Routine (Active Clash Detected)"
        : locale === "de"
        ? "Ausbalancierte Glass-Skin Routine"
        : "Balanced Glass-Skin Routine",
    cosmeticDisclaimer: locale === "de" ? COSMETIC_DISCLAIMER_DE : COSMETIC_DISCLAIMER_EN,
    steps,
    detectedActives: sortedActives,
    conflicts,
    amSpfAlert,
    amSpfMessage,
    resolvedSchedule,
    shelfMatchCount,
    estimatedSavedEur: Math.max(48, shelfMatchCount * 36),
  };
}

// Pairing code helpers — omits ambiguous 0, O, 1, I
const PAIRING_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generatePairingCode(): string {
  const bytes = new Uint8Array(6);
  globalThis.crypto.getRandomValues(bytes);
  let raw = "";
  for (let i = 0; i < 6; i++) {
    raw += PAIRING_ALPHABET[bytes[i] % PAIRING_ALPHABET.length];
  }
  return `${raw.slice(0, 3)}-${raw.slice(3, 6)}`;
}

export function normalizePairingCode(input: string): string {
  const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length !== 6) return cleaned;
  return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}`;
}

export function isValidPairingCode(input: string): boolean {
  const normalized = normalizePairingCode(input);
  return /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{3}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{3}$/.test(normalized);
}
