import { NextRequest } from "next/server";
import { z } from "zod";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { extractAndAnalyzeRoutine } from "@/lib/routine-and-ingredient-engine";
import { ensureDbReady } from "@/db";
import { extractedRoutines } from "@/db/schema";

const ExtractRequestSchema = z.object({
  url: z.string().trim().max(2048).optional(),
  rawCaptionOrInci: z.string().trim().max(6000).optional(),
  preferredDomain: z.enum(["skincare", "hair", "nails"]).optional(),
  existingShelfActives: z.array(z.string().trim().max(64)).max(50).optional(),
  locale: z.enum(["en", "de"]).optional().default("en"),
});

async function tryFetchOEmbedTitle(url: string): Promise<string> {
  try {
    const lower = url.toLowerCase();
    let endpoint: string | null = null;
    if (lower.includes("tiktok.com")) {
      endpoint = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;
    } else if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
      endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
    }
    if (!endpoint) return "";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 850);
    try {
      const res = await fetch(endpoint, { signal: controller.signal, headers: { Accept: "application/json" } });
      if (!res.ok) return "";
      const json = (await res.json()) as { title?: string; author_name?: string };
      return [json.title ?? "", json.author_name ?? ""].filter(Boolean).join(" — ");
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return "";
  }
}

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ExtractRequestSchema.safeParse(body);
    if (!parsed.success) {
      return jsonWithCors({ error: "Invalid request payload", details: parsed.error.flatten() }, 400);
    }

    const { url, rawCaptionOrInci, preferredDomain, existingShelfActives, locale } = parsed.data;
    if (!url && !rawCaptionOrInci) {
      return jsonWithCors({ error: "Provide a social video URL or raw caption / INCI list." }, 400);
    }

    const oembedText = url ? await tryFetchOEmbedTitle(url) : "";
    const combinedCaption = [oembedText, rawCaptionOrInci ?? ""].filter(Boolean).join(" ");

    const result = extractAndAnalyzeRoutine({
      url,
      rawCaptionOrInci: combinedCaption,
      preferredDomain,
      existingShelfActives,
      locale,
    });

    const db = await ensureDbReady();
    await db.insert(extractedRoutines).values({
      id: result.id,
      domain: result.domain,
      sourceUrl: result.sourceUrl ?? null,
      platform: result.platform,
      title: result.title,
      stepsJson: JSON.stringify(result.steps),
      detectedConflictsJson: JSON.stringify(result.conflicts),
      resolvedScheduleJson: JSON.stringify(result.resolvedSchedule),
      createdAt: new Date().toISOString(),
    });

    return jsonWithCors({ ok: true, routine: result }, 200);
  } catch (err) {
    console.error("[extract-routine]", err);
    return jsonWithCors({ error: "Routine extraction failed." }, 500);
  }
}
