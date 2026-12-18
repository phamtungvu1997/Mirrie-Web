# Mirrie Web — Live CRO & QA Fix List (`https://mirrie-web.vercel.app`)

**Audit Date:** 2026-12-18
**Viewports Tested:** Desktop `1440×900` · Mobile iPhone `393×852` (`hasTouch: true`, `isMobile: true`, `2x`)
**Locales Tested:** English (`EN`) & German (`DE`)
**Baseline Live Metrics (Home `/`):**
- Desktop: TTFB `7–10 ms` · FCP `236–412 ms` · LCP `236–412 ms` · CLS `0.0000` · Total Transfer `2,021 KB` (video `1,463 KB`, `poster: null`, `cache-control: max-age=0`)
- Mobile: TTFB `6–7 ms` · FCP `236–300 ms` · LCP `236–300 ms` · CLS `0.0000` · Total Transfer `1,999 KB` (video `1,463 KB`)
- Console / Page / HTTP 4xx–5xx Errors on first-party routes: `0`
- **External CTA check:** `https://apps.apple.com/app/mirrie-beauty-routines/id6740000000` → **HTTP 404**

---

## P0 — Critical Conversion & Trust Killers

### P0-1 · Dead App Store CTA returns HTTP 404
- **Routes:** `/` (Hero secondary CTA), `/welcome/[sessionId]` (QR code + "Open App Store" button)
- **Viewports / Locales:** All (`1440×900` & `393×852`, `EN` & `DE`)
- **Observed Defect:** `APP_STORE_URL` points to placeholder `https://apps.apple.com/app/mirrie-beauty-routines/id6740000000`, which returns **HTTP 404** on Apple's servers. Clicking the hero secondary CTA or scanning the post-checkout QR code sends high-intent users to an Apple error page.
- **Conversion Impact:** Severe drop-off & immediate trust destruction right at top-of-funnel and post-checkout.
- **Exact Replacement:**
  - `src/config/brand.ts`: Gate live App Store link behind `process.env.NEXT_PUBLIC_APP_STORE_URL` (`HAS_LIVE_APP_STORE`).
  - `src/components/HomeShowcase.tsx`: Replace broken external hero CTA with in-page high-intent secondary CTA `#live-import` (`"Check Your Routine Free"` / `"Routine kostenlos prüfen"`), keeping `/start` (`"Take 45-Sec Routine Quiz"` / `"45-Sek. Routine-Quiz starten"`) as primary.
  - `src/app/welcome/[sessionId]/page.tsx` & `src/components/WelcomeBridge.tsx`: When App Store is not yet live, encode the active `/welcome/[sessionId]` unlock URL into the QR code and replace the dead 404 button with a working `"Copy iPhone Unlock Link"` / `"iPhone-Link kopieren"` action plus a transparent iOS Early Access note.

### P0-2 · Serverless `/tmp` SQLite loss shows hardcoded fake `subscriber@mirrie.app` + `M7K-9P2` after checkout
- **Routes:** `/welcome/[sessionId]`, `/cancel`, `/api/stripe/checkout`, `/api/cancel`
- **Viewports / Locales:** All (`1440×900` & `393×852`, `EN` & `DE`)
- **Observed Defect:** After submitting checkout with `cro-audit@mirrie-test.de` (API returned `pairingCode: "4WV-EKD"`), `/welcome/cs_sandbox_...` ran on a separate Vercel serverless instance whose ephemeral `/tmp/mirrie.db` lacked the row and silently fell back to hardcoded `subscriber@mirrie.app` and `M7K-9P2`. Likewise, `/cancel` cannot locate subscriptions across cold Lambda instances.
- **Conversion Impact:** Post-purchase panic ("Did my payment go to someone else? Why is my email wrong?") and broken § 312k BGB 2-click cancellation on Vercel.
- **Exact Replacement:**
  - Add `src/lib/checkout-receipt.ts` implementing an HMAC-SHA256 signed `HttpOnly; SameSite=Lax; Path=/` cookie (`mirrie_checkout_receipt`).
  - `src/app/api/stripe/checkout/route.ts`: Set the signed cookie with `{ id, sessionId, email, planId, pairingCode, rcAppUserId, status, createdAt }`.
  - `src/app/welcome/[sessionId]/page.tsx`: Read DB first, then fall back to verified receipt cookie matching `sessionId`, so the user always sees their real email, plan, and pairing code.
  - `src/app/api/cancel/route.ts`: Fall back to verified receipt cookie for Step 1 lookup and Step 2 § 312k BGB cancellation (marking cookie status `"canceled"`).

### P0-3 · Inverted Mobile Hero CTA Visual Hierarchy (`393×852`)
- **Route:** `/`
- **Viewport / Locales:** Mobile `393×852` (`EN` & `DE`)
- **Observed Defect:** Primary CTA (`Take 45-Sec Routine Quiz →`) renders at intrinsic width (~70%, left-aligned) while the secondary button beneath it stretches 100% full width, making the secondary action visually larger than the primary CTA.
- **Conversion Impact:** Splits mobile attention and weakens primary funnel entry rate.
- **Exact Replacement:**
  - `src/components/HomeShowcase.tsx`: Add `className="w-full sm:w-auto"` to both the primary `LoviPrimaryButton` and the secondary CTA inside the hero `flex flex-col sm:flex-row` stack.

### P0-4 · Broken § 312k BGB 2-Click Cancellation API Contract (HTTP 400 on every lookup)
- **Routes:** `/cancel` → `POST /api/cancel`
- **Viewports / Locales:** All (`EN` & `DE`)
- **Observed Defect:** `src/app/cancel/page.tsx` posted `{ step: "lookup", identifier }` and `{ step: "confirm", subscriptionId }`, whereas `src/app/api/cancel/route.ts` strictly required `{ action, email, pairingCode }`, returning **HTTP 400 `Invalid cancellation request.`** on every real cancellation attempt.
- **Conversion & Legal Impact:** Critical German consumer-law compliance defect (§ 312k BGB) and severe trust killer for users testing cancellation before/after subscribing.
- **Exact Replacement:**
  - `src/app/api/cancel/route.ts`: Accept both `{ step, identifier }` and `{ action, email, pairingCode }` payloads, auto-detecting email vs. 6-character pairing code from `identifier`, with signed-cookie fallback for Vercel serverless continuity.

---

## P1 — High-Impact Conversion Friction

### P1-1 · Paywall "Free Trial Enabled" toggle is cosmetic when switched OFF
- **Route:** `/start` (Step 8 Paywall)
- **Viewports / Locales:** All (`EN` & `DE`)
- **Observed Defect:** Toggling `Free Trial Enabled` OFF hides the 3-node timeline, yet the toggle subtext still says `"€0 due today · Reminder on Day 2"`, plan cards still say `"3-day free trial, then €39.99/year"`, and the CTA still says `"Start 3-Day Free Trial"`.
- **Conversion Impact:** Confuses users who inspect pricing carefully and erodes trust at the exact payment moment.
- **Exact Replacement:**
  - `src/components/QuizFunnel.tsx`: Dynamically update toggle subtitle, plan subtitles, and submit CTA label when `freeTrialEnabled === false`, and pass `freeTrialEnabled` to `/api/stripe/checkout`.
  - `src/app/api/stripe/checkout/route.ts`: Accept optional `freeTrialEnabled` boolean (default `true`) and only set Stripe `trial_period_days` when enabled.

### P1-2 · 1.5 MB Hero/Quiz Video has `poster: null` and `Cache-Control: max-age=0`
- **Routes:** `/`, `/start`
- **Viewports / Locales:** All (especially mobile on cellular)
- **Observed Defect:** `/mirrie-onboarding-ritual.mp4` (1,463 KB) has no `poster` attribute and is served with `cache-control: public, max-age=0, must-revalidate`.
- **Conversion Impact:** Blank video rectangle before first frame decodes on slower mobile connections + unnecessary 1.5 MB re-validation on repeat visits.
- **Exact Replacement:**
  - Extract first frame to `public/mirrie-onboarding-poster.webp` (~15–25 KB).
  - Add `poster="/mirrie-onboarding-poster.webp"` to `<video>` in `HomeShowcase.tsx` and `QuizFunnel.tsx`.
  - Configure immutable 1-year `Cache-Control` headers for `/mirrie-onboarding-ritual.mp4` and `/mirrie-onboarding-poster.webp` in `next.config.ts`.

### P1-3 · Duplicate `· Mirrie · Mirrie` in `<title>` tags & missing `<html lang>` sync
- **Routes:** `/pair`, `/pair/[slug]`, `/impressum`, `/datenschutz`, `/cancel`
- **Observed Defect:** `layout.tsx` defines `title.template = "%s · Mirrie"`, while `/pair`, `/pair/[slug]`, `/impressum`, and `/datenschutz` also append `· Mirrie` manually, outputting `Impressum · Mirrie · Mirrie`. `i18n.tsx` also leaves `<html lang="en">` hardcoded even in German mode and never auto-detects `de` browser locale on first visit.
- **Conversion Impact:** Amateurish browser tabs & SERP titles; German visitors with `de-DE` browser locale land on English by default.
- **Exact Replacement:**
  - Remove hardcoded `· ${BRAND_NAME}` from `src/app/pair/page.tsx`, `src/app/pair/[slug]/page.tsx`, `src/app/impressum/page.tsx`, and `src/app/datenschutz/page.tsx`.
  - Sync `document.documentElement.lang = locale` and detect `navigator.language.toLowerCase().startsWith("de")` on first visit (when `localStorage` has no saved preference) in `src/lib/i18n.tsx`.

### P1-4 · Empty vertical void in `/welcome/[sessionId]` right card
- **Route:** `/welcome/[sessionId]`
- **Viewport:** Desktop `1440×900` (`EN` & `DE`)
- **Observed Defect:** Card 2 (`02 · 1-Tap Aktivierung`) uses `flex-col justify-between`, leaving a large hollow gap between the primary button and the 6-character pairing code.
- **Exact Replacement:**
  - `src/components/WelcomeBridge.tsx`: Replace awkward void with balanced vertical rhythm and a crisp 2-step confirmation note above the pairing code divider.

---

## P2 — German Copy Naturalness, Currency Formatting & Trust Polish

### P2-1 · Mixed English/German currency formatting on Paywall & Quiz (`DE`)
- **Route:** `/start` (Steps 6 & 8)
- **Observed Defect:** `€0.77` and `€5.99` (English dot) sit right next to `€39,99/Jahr` (German comma) and `~€216`.
- **Exact Replacement:** Add `formatEur(amount, locale)` in `QuizFunnel.tsx`: DE → `0,77 €`, `5,99 €`, `39,99 €`, `0 €`, `ca. 216 €`; EN → `€0.77`, `€5.99`, `€39.99`, `€0`, `~€216`.

### P2-2 · Awkward Anglicisms, Internal Vendor Jargon & Unlinked `/cancel` Text
- **Routes:** `/impressum`, `/datenschutz`, `/welcome/[sessionId]`, `/start`, `/`, Footer
- **Observed Defects & Exact Replacements:**
  1. `impressum/page.tsx` & `datenschutz/page.tsx`: `"10119 Berlin, Germany"` → `"10119 Berlin, Deutschland"`.
  2. `datenschutz/page.tsx`: `"(Domains, Kosmetik-Wirkstoffe, Regal-Umfang)"` → `"(Pflegebereiche, Kosmetik-Wirkstoffe, Produktanzahl)"`; make `/cancel` a clickable `<Link href="/cancel">/cancel</Link>`.
  3. `routine-and-ingredient-engine.ts` (`COSMETIC_DISCLAIMER_DE`) & `impressum/page.tsx`: `"Formulierungs-Layering-Hinweise"` → `"Hinweise zur Wirkstoff-Kombination"`.
  4. `WelcomeBridge.tsx`:
     - `"6-Stelliger Kopplungscode"` → `"6-stelliger Kopplungscode"`
     - Remove internal vendor name `"wurde mit RevenueCat synchronisiert"` / `"synced with RevenueCat"` → `"Dein Zugang (Mirrie Pro Jahresabo) für {email} ist aktiv. Verbinde jetzt dein iPhone, um deinen Plan zu starten."` / `"Your {plan} access for {email} is active. Connect your iPhone below to start your plan."`
  5. `QuizFunnel.tsx` Paywall footer: Turn raw plain-text `/cancel` into a clickable `<Link href="/cancel">` (`"Jederzeit in 2 Klicks online kündbar · Keine versteckten Gebühren"` / `"Cancel anytime in 2 clicks · No hidden fees"`), and polish Day 3 DE copy to `"Verlängert sich nur, wenn du nicht vorher in 2 Klicks online kündigst."`.
  6. `HomeShowcase.tsx`: Localize remaining English DE preview strings (`"Retinal Dry-Down · 01:30"` → `"Retinal Einziehzeit · 01:30"`, `"BIAB LED Cure · 00:60"` → `"BIAB LED-Aushärtung · 00:60"`, `"At-Home BIAB Gel-Prep"` → `"BIAB Gel-Maniküre daheim"`).
