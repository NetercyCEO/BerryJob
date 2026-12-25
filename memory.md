# Memory — BerryJob

## Current State

- **Visual & Interactive Redesign Complete**:
  - Warm porcelain-cream (`#faf6f3`) + velvet-berry (`#b8295e`) + espresso-cocoa (`#1f1716`) palette with `Plus Jakarta Sans` + `Cormorant Garamond` (italic accent words).
  - Lightweight procedural Three.js `three/webgpu` + `three/tsl` 3D sculptures (`BerryCluster3D`, `CocoaJar3D`) with WebGPU → WebGL2 smart fallback, `IntersectionObserver` pause, and inline SVG fallback.
  - FlowGen-adapted Web Audio tactile chimes + iOS Taptic Engine `<input type="checkbox" switch>` haptics (`lib/feedback.ts`, `IOSHapticOverlay.tsx`), persistent mute toggle, GPU-composited session `PageLoader`, GSAP ScrollTrigger `LandingMotion`, and iOS safe-area mobile bottom tab bar.
- **3D Berry Logo, Favicon & 3s Nutella Loaders**:
  - Website logo (`Logo.tsx`) now renders the compact spinning 3D berry cluster (`BerryLogo3D.tsx` with `Berry3DMarkSvg` fallback).
  - 3D-shaded berry favicon (`app/icon.svg`) and iOS touch icon (`app/apple-icon.tsx`) generated natively via Next.js 16.
  - `CocoaJar3D.tsx` renders the studio `berry` label at exact 1:1 wrap ratio (`2650×400`), with `PageLoader.tsx` showing the **3s minimum** jar loader **only** when entering account routes (`/dashboard`, `/find-jobs`, `/tracker`, `/profile`) from `/` or `/login` (or 1x direct session entry). Removed global `app/loading.tsx` and the search jar loader.
- **Minimal Single-Screen `/` & Decluttered Flows**:
  - `/` (`app/page.tsx`, `Hero.tsx`) is a single calm `100svh` welcome screen with **no navbar, no footer, and no extra sections** — subtle top-right Sound toggle, editorial headline, 1-line subtitle, single `Get Started` pill CTA, and `BerryCluster3D`. Removed unused `HowItWorks`, `Features`, `SuccessStory`, `CTASection`.
  - `/login` (`app/(auth)/login/page.tsx`, `LoginCard.tsx`) is a serene `100svh` auth view with `<Logo href="/" />`, interactive **`CocoaJar3D`** (`Tap the jar`), and 1-line headline beside the Supabase Email Auth form.
  - `/profile` narrowed to `max-w-3xl`: calm progress strip (`ProfileAttentionBanner`, no orange warning chips), compact `Step 1 · Your CV` (`ResumeSection`, single berry `Auto-fill Profile from Resume` CTA + quiet `Generate PDF`), and `ProfileForm` split into always-visible **Your Essentials** + 3 closed-by-default collapsible `<details>` drawers (`Work Experience`, `Education`, `Contact & Preferences`).
  - `/find-jobs` narrowed to `max-w-5xl`: clean 1-row `SearchControls` with pill toggles, 1-tap quick-filter pills + expandable `More filters` panel in `JobFilters`, and dual-mode `JobsTable` (mobile tappable cards + airy 4-column desktop table hiding `MBO ?` and empty salaries).
- **AI Job Summaries (No More Text Walls)**:
  - `lib/gemini.ts` (`scoreJobsBatch` + `summarizeJobDescription`), `app/api/agent/find/route.ts`, and `POST /api/jobs/[id]/summarize` summarize every job posting into a 2–3 sentence overview (`about_company`) plus concise bullets (`responsibilities`, `requirements`, `nice_to_have`, `benefits`) with zero DB migrations.
  - `lib/adzuna.ts` preserves paragraph breaks when stripping HTML from Adzuna JSON-LD descriptions.
  - `JobDescription.tsx` renders the structured **Job Summary** card (auto-summarizing & caching legacy jobs once on view) with the cleaned original posting tucked in a collapsed `Read original full description` drawer.
- **PWA & Cross-Browser Navbar/Scrollbars**:
  - `GeminiUsageBar` now renders **below** the navbar row (only on `/find-jobs*` and `/profile`), styled cleanly for mobile.
  - Added `.glass-nav` + `color-scheme: light` + styled scrollbars for Chrome, Safari, and Firefox in `app/globals.css`.
  - Full installable PWA (`app/manifest.ts`, `app/icons/[size]/route.tsx` with pure red berry `192`/`512`/`maskable-512` PNGs, safe static-only `public/sw.js`, `PwaInstallButton.tsx` for Chrome + iOS Safari).
  - `TrackerBoard.tsx` adds mobile status tab pills + full-width column cards on `< md` screens.
- **Minimal AI Quota Bar**: `GeminiUsageBar` shows `AI Quota` + berry progress bar + `XX% (left / 100)` + reset countdown, visible only on `/find-jobs*` and `/profile`.
  - Removed all Muse/MCP files (`app/api/mcp/route.ts`, `app/.well-known/oauth-protected-resource/route.ts`, `app/oauth/consent/page.tsx`, `OAuthConsentCard.tsx`, `MuseConnectorCard.tsx`, `CopyMusePromptButton.tsx`).
  - Deleted the Muse dynamic OAuth client and consent rows from Supabase (`flzgmwbzsmqtedivrryj` now has 0 rows in `auth.oauth_clients` and `auth.oauth_consents`).
  - Added centralized [lib/gemini.ts](file:///d:/Desktop/App/NikooJob/lib/gemini.ts) (`gemini-3.5-flash-lite`, configurable via `GEMINI_MODEL`, `store: false`, strict JSON Schema + Zod validation, 429 handling).
  - Added `POST /api/profile/extract` (PDF → Gemini → `profiles` auto-fill) and `POST /api/jobs/[id]/research` (scraper → Gemini → 9-field `company_research`).
  - Upgraded `POST /api/agent/find` (JSON-LD `validThrough` / `datePosted` verification + full description enrichment before Gemini batch scoring + duplicate URL skipping), `POST /api/resume/generate` (safety guard preventing blank overwrite + Gemini polish fallback), and `POST /api/resume/tailor` (Gemini tailored CV + cover letter + updated score with deterministic fallback).
  - Added real Gemini free-tier usage top bar (`GeminiUsageBar`, `GET /api/gemini/usage`, `lib/gemini-usage.ts`) tracking remaining daily free requests (`left / 100`, configurable via `GEMINI_FREE_DAILY_LIMIT`), exact `interaction.usage` token counts in `agent_logs`, midnight PT reset countdown, and 1-click link to Google AI Studio.
  - Added `ApplyOptionsCard` with primary 1-click **Search & Apply on Google ({company})** button (zero AI tokens), secondary **Open Adzuna Listing** link, and Dutch job board quick-search pills (Google Jobs, Indeed NL, Nationale Vacaturebank, Jobbird, Werkzoeken.nl). Removed Free-Tier-blocked `verify-links` grounding endpoint.
  - Added `deleteJob` **Remove** action on job details.
- **Live Production**: `https://berryjob.vercel.app` (linked to private GitHub repo `https://github.com/NetercyCEO/BerryJob`, auto-deploys on push to `main`).
- **Backend & Auth**: Live Supabase project `flzgmwbzsmqtedivrryj` (`eu-west-1`) with RLS enabled, private `resumes` bucket, zero security advisor issues, and Supabase Email Auth (Password + Sign up + Magic Link).

## Pending User Actions

1. Toggle **Enable the Supabase OAuth Server** OFF at `https://supabase.com/dashboard/project/flzgmwbzsmqtedivrryj/auth/oauth-server`.
2. Send the cleanup prompt to Muse to remove the BerryJob connector from Muse.
3. Add `GEMINI_API_KEY` (from `https://aistudio.google.com/apikey`) to Vercel (`Production` + `Preview`) and redeploy to activate all 1-click AI features.
