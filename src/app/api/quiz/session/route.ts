import { NextRequest } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { jsonWithCors, optionsCors } from "@/lib/cors";
import { ensureDbReady } from "@/db";
import { quizSessions } from "@/db/schema";
import { buildFourNightCycle } from "@/lib/routine-and-ingredient-engine";

const QuizSessionSchema = z.object({
  locale: z.enum(["en", "de"]).default("en"),
  selectedDomains: z.array(z.enum(["skincare", "hair", "nails"])).min(1),
  primaryGoal: z.string().trim().min(1).max(120),
  sensitivityLevel: z.string().trim().min(1).max(80),
  ownedActives: z.array(z.string().trim().max(64)).max(30),
  shelfBottleCount: z.number().int().min(1).max(60),
  estimatedShelfWasteEur: z.number().int().min(10).max(2000),
});

export async function OPTIONS() {
  return optionsCors();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = QuizSessionSchema.safeParse(body);
    if (!parsed.success) {
      return jsonWithCors({ error: "Invalid quiz session payload", details: parsed.error.flatten() }, 400);
    }

    const id = crypto.randomUUID();
    const rcAppUserId = `mir_rc_${crypto.randomBytes(8).toString("hex")}`;
    const now = new Date().toISOString();
    const recommendedSchedule = buildFourNightCycle(parsed.data.ownedActives, parsed.data.locale);

    const db = await ensureDbReady();
    await db.insert(quizSessions).values({
      id,
      rcAppUserId,
      locale: parsed.data.locale,
      selectedDomainsJson: JSON.stringify(parsed.data.selectedDomains),
      primaryGoal: parsed.data.primaryGoal,
      sensitivityLevel: parsed.data.sensitivityLevel,
      ownedActivesJson: JSON.stringify(parsed.data.ownedActives),
      shelfBottleCount: parsed.data.shelfBottleCount,
      estimatedShelfWasteEur: parsed.data.estimatedShelfWasteEur,
      recommendedScheduleJson: JSON.stringify(recommendedSchedule),
      completedAt: now,
      createdAt: now,
    });

    return jsonWithCors({
      ok: true,
      sessionId: id,
      rcAppUserId,
      recommendedSchedule,
    });
  } catch (err) {
    console.error("[quiz/session]", err);
    return jsonWithCors({ error: "Could not save quiz session." }, 500);
  }
}
