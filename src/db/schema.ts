import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const quizSessions = sqliteTable("quiz_sessions", {
  id: text("id").primaryKey(),
  rcAppUserId: text("rc_app_user_id").notNull(),
  locale: text("locale").notNull().default("en"),
  selectedDomainsJson: text("selected_domains_json").notNull(),
  primaryGoal: text("primary_goal").notNull(),
  sensitivityLevel: text("sensitivity_level").notNull(),
  ownedActivesJson: text("owned_actives_json").notNull(),
  shelfBottleCount: integer("shelf_bottle_count").notNull().default(8),
  estimatedShelfWasteEur: integer("estimated_shelf_waste_eur").notNull().default(180),
  recommendedScheduleJson: text("recommended_schedule_json").notNull(),
  completedAt: text("completed_at"),
  createdAt: text("created_at").notNull(),
});

export const webSubscriptions = sqliteTable("web_subscriptions", {
  id: text("id").primaryKey(),
  rcAppUserId: text("rc_app_user_id").notNull(),
  customerEmail: text("customer_email").notNull(),
  planId: text("plan_id").notNull(), // 'annual_3999' | 'weekly_trial_599'
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripeCheckoutSessionId: text("stripe_checkout_session_id"),
  pairingCode: text("pairing_code").notNull().unique(),
  revenueCatSynced: integer("revenue_cat_synced", { mode: "boolean" }).notNull().default(false),
  withdrawalWaiverAcceptedAt: text("withdrawal_waiver_accepted_at").notNull(),
  status: text("status").notNull().default("trialing"), // 'trialing' | 'active' | 'canceled'
  claimedOnIosAt: text("claimed_on_ios_at"),
  createdAt: text("created_at").notNull(),
});

export const extractedRoutines = sqliteTable("extracted_routines", {
  id: text("id").primaryKey(),
  domain: text("domain").notNull(), // 'skincare' | 'hair' | 'nails'
  sourceUrl: text("source_url"),
  platform: text("platform").notNull(), // 'tiktok' | 'instagram' | 'youtube' | 'paste'
  title: text("title").notNull(),
  stepsJson: text("steps_json").notNull(),
  detectedConflictsJson: text("detected_conflicts_json").notNull(),
  resolvedScheduleJson: text("resolved_schedule_json").notNull(),
  createdAt: text("created_at").notNull(),
});

export type QuizSessionRow = typeof quizSessions.$inferSelect;
export type WebSubscriptionRow = typeof webSubscriptions.$inferSelect;
export type ExtractedRoutineRow = typeof extractedRoutines.$inferSelect;
