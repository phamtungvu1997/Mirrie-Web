import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";
import { extractAndAnalyzeRoutine } from "@/lib/routine-and-ingredient-engine";
import { count } from "drizzle-orm";

// Vercel's serverless filesystem is read-only outside /tmp, so fall back to a
// /tmp SQLite file there when no remote DATABASE_URL (e.g. Turso) is configured.
const DATABASE_URL =
  process.env.DATABASE_URL ||
  (process.env.VERCEL ? "file:/tmp/mirrie-web.db" : "file:./mirrie-web.db");

let _client: Client | null = null;
let _db: LibSQLDatabase<typeof schema> | null = null;
let _initPromise: Promise<void> | null = null;

function getClient(): Client {
  if (!_client) {
    _client = createClient({
      url: DATABASE_URL,
      authToken: process.env.DATABASE_AUTH_TOKEN,
    });
  }
  return _client;
}

export function getDb(): LibSQLDatabase<typeof schema> {
  if (!_db) {
    _db = drizzle(getClient(), { schema });
  }
  return _db;
}

export async function ensureDbReady(): Promise<LibSQLDatabase<typeof schema>> {
  const db = getDb();
  if (!_initPromise) {
    _initPromise = (async () => {
      const client = getClient();
      await client.execute(`
        CREATE TABLE IF NOT EXISTS quiz_sessions (
          id TEXT PRIMARY KEY,
          rc_app_user_id TEXT NOT NULL,
          locale TEXT NOT NULL DEFAULT 'en',
          selected_domains_json TEXT NOT NULL,
          primary_goal TEXT NOT NULL,
          sensitivity_level TEXT NOT NULL,
          owned_actives_json TEXT NOT NULL,
          shelf_bottle_count INTEGER NOT NULL DEFAULT 8,
          estimated_shelf_waste_eur INTEGER NOT NULL DEFAULT 180,
          recommended_schedule_json TEXT NOT NULL,
          completed_at TEXT,
          created_at TEXT NOT NULL
        );
      `);
      await client.execute(`
        CREATE TABLE IF NOT EXISTS web_subscriptions (
          id TEXT PRIMARY KEY,
          rc_app_user_id TEXT NOT NULL,
          customer_email TEXT NOT NULL,
          plan_id TEXT NOT NULL,
          stripe_customer_id TEXT,
          stripe_subscription_id TEXT,
          stripe_checkout_session_id TEXT,
          pairing_code TEXT NOT NULL UNIQUE,
          revenue_cat_synced INTEGER NOT NULL DEFAULT 0,
          withdrawal_waiver_accepted_at TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'trialing',
          claimed_on_ios_at TEXT,
          created_at TEXT NOT NULL
        );
      `);
      await client.execute(`
        CREATE TABLE IF NOT EXISTS extracted_routines (
          id TEXT PRIMARY KEY,
          domain TEXT NOT NULL,
          source_url TEXT,
          platform TEXT NOT NULL,
          title TEXT NOT NULL,
          steps_json TEXT NOT NULL,
          detected_conflicts_json TEXT NOT NULL,
          resolved_schedule_json TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
      `);

      const existing = await db.select({ value: count() }).from(schema.extractedRoutines);
      if ((existing[0]?.value ?? 0) === 0) {
        const demos = [
          extractAndAnalyzeRoutine({
            url: "https://www.tiktok.com/@glassskin.lab/video/7440123456789",
            rawCaptionOrInci: "7% Glycolic Acid toner, 0.5% Retinol serum, 10% Niacinamide, Hyaluronic Acid, Ceramide cream",
            preferredDomain: "skincare",
          }),
          extractAndAnalyzeRoutine({
            url: "https://www.instagram.com/reel/C8glossyHairDemo/",
            rawCaptionOrInci: "Rosemary pre-wash scalp oil, clarifying shampoo, peptide bond builder 4 min, keratin protein mask, moisture mask, heat protectant",
            preferredDomain: "hair",
          }),
          extractAndAnalyzeRoutine({
            url: "https://youtube.com/shorts/biabNailPrepDemo",
            rawCaptionOrInci: "Dry cuticle prep, nail dehydrator, acid-free primer, rubber base coat 60s LED cure, BIAB builder apex 10s flash cure + 60s full cure, top coat, jojoba cuticle oil",
            preferredDomain: "nails",
          }),
        ];
        const now = new Date().toISOString();
        for (const demo of demos) {
          await db.insert(schema.extractedRoutines).values({
            id: demo.id,
            domain: demo.domain,
            sourceUrl: demo.sourceUrl ?? null,
            platform: demo.platform,
            title: demo.title,
            stepsJson: JSON.stringify(demo.steps),
            detectedConflictsJson: JSON.stringify(demo.conflicts),
            resolvedScheduleJson: JSON.stringify(demo.resolvedSchedule),
            createdAt: now,
          });
        }
      }
    })();
  }
  await _initPromise;
  return db;
}
