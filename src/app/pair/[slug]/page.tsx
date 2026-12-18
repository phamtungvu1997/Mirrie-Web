import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PairDetailView } from "@/components/PairDetailView";
import {
  getAllPairSlugs,
  getPairDataBySlug,
  buildPairJsonLd,
} from "@/lib/pairings-catalog";
import { BRAND_NAME } from "@/config/brand";

export function generateStaticParams() {
  return getAllPairSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = getPairDataBySlug(slug);
  if (!data) return { title: "Active Pairing Not Found" };

  return {
    title: `Can You Layer ${data.activeA.nameEn} and ${data.activeB.nameEn}? · ${BRAND_NAME}`,
    description: data.answerFirstVerdictEn,
  };
}

export default async function PairDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getPairDataBySlug(slug);
  if (!data) notFound();

  const jsonLdBlocks = buildPairJsonLd(data);

  return <PairDetailView data={data} jsonLdBlocks={jsonLdBlocks} />;
}
