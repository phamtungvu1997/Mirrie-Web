import type { Metadata } from "next";
import { PairHubView } from "@/components/PairHubView";
import { getAllPairSlugs, getPairDataBySlug } from "@/lib/pairings-catalog";
import { BRAND_NAME } from "@/config/brand";

export const metadata: Metadata = {
  title: `Skincare Active Layering Index · ${BRAND_NAME}`,
  description:
    "Explore 30+ cosmetic ingredient pairing guides: Retinol & Glycolic Acid, Vitamin C & Copper Peptides, Benzoyl Peroxide & Tretinoin, and Salicylic Acid & Niacinamide.",
};

export default function PairHubPage() {
  const items = getAllPairSlugs()
    .map((slug) => getPairDataBySlug(slug))
    .filter((d): d is NonNullable<typeof d> => d !== null);

  return <PairHubView items={items} />;
}
