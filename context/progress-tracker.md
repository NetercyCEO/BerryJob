# Progress Tracker

Update this file after every completed feature.

---

## Current Status

**Phase:** Baseline Complete (Phases 1–5)
**Last completed:** 17 Application Tracker Real Data (`/tracker`)
**Next:** Customization phase (UI redesign, deployment to Vercel + connect `muse.ai`, live testing with Adzuna NL)

---

## Progress

### Phase 1 — Foundation (Supabase + OAuth 2.1)

- [x] 01 Homepage
- [x] 02 Auth (Google OAuth + Supabase OAuth 2.1 Consent & RFC 9728 discovery)
- [x] 03 Database Schema & Storage RLS (Applied to live Supabase `flzgmwbzsmqtedivrryj`, incl. migration `006_drop_muse_key_columns`)

### Phase 2 — Profile & Muse MCP Connector

- [x] 04 Profile Page — Full UI (`MuseConnectorCard`, `ResumeSection`, `ProfileForm`)
- [x] 05 Profile & Resume Save Logic
- [x] 06 Muse MCP Server (`/api/mcp` with 9 tools + `get_profile_and_resume` / `update_profile`)
- [x] 07 Deterministic Base Resume PDF Generation + Muse `generate_resume_pdf` MCP tool

### Phase 3 — Find Jobs (Netherlands + MBO Internships)

- [x] 08 Find Jobs Page — Full UI (Resume-synced title, Stage & MBO toggles)
- [x] 09 Adzuna NL Discovery & Baseline Scoring (`/api/agent/find` + MCP `search_nl_jobs` / `save_scored_jobs`)
- [x] 10 Filter + Sort + Pagination (`/api/jobs`)

### Phase 4 — Job Details, Company Research & Tailoring

- [x] 11 Job Details Page — Full UI (`/find-jobs/[id]`)
- [x] 12 Company Research Dossier Display + Muse MCP Prompt (`fetch_company_pages` / `save_company_research`)
- [x] 13 Per-Job Tailored Resume PDF & Cover Letter (`/api/resume/tailor` + `TailorResumeCard`)

### Phase 5 — Dashboard & Application Kanban

- [x] 14 Dashboard Page — Full UI
- [x] 15 Dashboard Real Data (DB-driven KPIs, Recent Activity, 3 Recharts charts)
- [x] 16 Application Tracker Kanban — Full UI (`/tracker`)
- [x] 17 Application Tracker Real Data (`actions/jobs.ts` drag-and-drop + status dropdown + notes)
- [x] 18 Blue theme palette (red berry mark preserved), persistent gliding navbar pills, slow hover/tab transitions, AudioContext user-activation gating, and native Chrome PWA install banner fix
- [x] 19 Lifted mobile bottom dock, optimistic nav glide, route `loading.tsx` skeletons, cached `getClaims()` auth, reordered TrackerBoard (status pills first + wrapping, Quick Save below showing first 3), and compact mobile cards
- [x] 20 Restored velvet berry palette + added FlowGen-inspired matte charcoal gray dark mode (`html.dark` tokens, `lib/theme.ts`, `ThemeToggle` on Hero/Login/Navbar, zero-FOUC inline init script)
- [x] 21 Mobile visual simplification (icon-only mobile dock elevated to `2.5rem+safe-area`, `pb-36` account pages, mobile berry-only logo, responsive quota bar without `"AI Quota"` text, placeholder-first `ProfileForm`/`LoginCard`, clean `JobsTable` & centered arrow-only `JobsPagination`, haptic `TrackerBoard`), FlowGen smooth animations, iPhone Taptic Engine Tailwind v4 switch fix, and SW cache bump (`berryjob-static-v4`)
- [x] 22 Luxury UI overhaul: WCAG AA muted text & dark depth hairline tokens, `.page-title`/`.card-lift`/`.skeleton-shimmer`, global `<Toaster />` + `<MatchRing />` + `<CompanyMonogram />`, `BerryCluster3D` FlowGen-style TSL diamond sparks & shatter burst, minimal berry-only top header with compact AI Quota Ring popover & icon-only Sign out, FlowGen-style bottom floating desktop nav pill + 4px mobile active dot (`pb-36 md:pb-24` clearance), editorial Dashboard (greeting, single Next-action card, Pipeline strip -> `/tracker?tab=...`, collapsed 2-chart Insights), Find Jobs mobile bottom sheet + desktop segmented search bar + 3-step progress, Job Details 2-col sticky layout + Undo remove toast, Tracker `xl:` Kanban breakpoint + next-step pill + `•••` status popover + `"New Matches"` 3-card row, Profile completion ring + CV file chip + flattened drawers + sticky dirty Save pill, 2-tab Login with compact mobile jar, and SW cache bump (`berryjob-static-v5`)
- [x] 23 Final polish: removed scroll-top arrow & divider from desktop bottom pill, fixed stale `pendingNav` active-pill sync on external navigation, guaranteed visible spinning 3D berry logo (`BerryLogo3D` SVG cross-fade + brighter lighting), Dashboard Insights open by default (dropped subtitle & non-profile Next-Action card), removed redundant visible Tracker/Profile/Find Jobs headings, expanded Tracker cards & renamed preview link to `"More"`, lifted dark-mode contrast/text visibility (`#242528` / `#f7f8fa`), and bumped SW cache (`berryjob-static-v6`)
- [x] 24 Theme-adaptive dark grey berry icons & 5-per-page Find Jobs pagination: added shared `lib/berry-icon.tsx`, updated `app/icon.svg` (dark default + `prefers-color-scheme: light`), `app/apple-icon.tsx` (full-bleed dark grey berry), `app/icons/[size]/route.tsx` (dark/light PNG icons + SVG favicons), replaced `app/manifest.ts` with dynamic `app/manifest.webmanifest/route.ts`, added `Accept-CH: Sec-CH-Prefers-Color-Scheme`, synced favicon/apple-touch-icon/manifest/cookie/`theme-color` via `lib/theme.ts` + `ExperienceProvider.tsx` + `app/layout.tsx`, bumped SW cache (`berryjob-static-v7`), and updated Find Jobs pagination to 5 jobs per page (`JOBS_PAGE_SIZE = 5`) with deterministic tie-breaker sorting, smooth scroll-to-top, and compact wrapping `JobsPagination`
- [x] 25 Mobile AI quota popover fix & defensive 5-per-page cap: fixed `GeminiUsageBar` clipping off the left edge on mobile (`fixed right-4 top-[calc(4.5rem+env(safe-area-inset-top))]` opaque `bg-surface` sheet on mobile, `sm:absolute` anchored popover on desktop, clean two-column header row) and defensively sliced `visibleJobs` to `JOBS_PAGE_SIZE` (5) in `FindJobsClient.tsx`
- [x] 26 Universal PWA install icon & minimal browser install pop-up: added global `lib/pwa.ts` (`beforeinstallprompt` + standalone tracking), loader active signal in `lib/sceneReady.ts` + `PageLoader.tsx`, minimal session-once `InstallAppModal.tsx` (account/profile routes only, waits for loader, dark/light icon preview, `X` close, `Download the app` CTA, platform fallback hint), top-left Download icon on `Hero.tsx` (no auto pop-up on landing), universal `h-10 w-10` `PwaInstallButton.tsx` in `Navbar.tsx` (`gap-1.5 sm:gap-2`), and bumped SW cache (`berryjob-static-v8`)
- [x] 27 Tracker `•••` menu stacking & Profile button polish: elevated open `TrackerJobCard` to `z-50`, added automatic upward menu flip near bottom of viewport, and switched outside dismissal to `pointerdown`; removed duplicate static bottom `Save changes` button in `ProfileForm.tsx` (keeping only the floating sticky berry pill when `isDirty`); colorized `TagInput` `Add` button with berry accent only when `draft` has text (muted/disabled when empty); bumped SW cache (`berryjob-static-v9`)
- [x] 28 Mobile navbar dot removal & audio/haptic boost: removed the 4px active dot beneath the active mobile dock icon in `Navbar.tsx`, raised `SOUND_VOLUME` (`1.15` → `2.25`) and `triggerNavFeedback` peak gain (`0.036` → `0.054`) in `lib/feedback.ts`, scaled Android vibration pulse durations by `1.5×` (`HAPTIC_SCALE`), and bumped SW cache (`berryjob-static-v10`)
- [x] 29 2× louder navbar tab-switch sound: added dedicated `triggerTabSwitchFeedback()` (`peakGain: 0.108` vs `0.054`) wired exclusively to desktop and mobile Navbar tab switches (with `data-feedback="custom"` to avoid double-triggering), leaving all other sounds unchanged, and bumped SW cache (`berryjob-static-v11`)
- [x] 30 Interactive loading-screen jar lid-jump physics: enabled `interactive` on `CocoaJar3D` inside `PageLoader.tsx` (`role="status"` root, `touch-manipulation`), upgraded `CocoaJar3D.tsx` with camera headroom and frame-rate-independent spring/gravity lid jump, spin, alternating tilt, landing bounce, jar-body squash-and-stretch recoil, reactive SVG fallback, and bumped SW cache (`berryjob-static-v12`)
- [x] 31 Sound level rebalance: upgraded ONLY `triggerTabSwitchFeedback()` to a loud clipping-free two-layer marimba pop (`360→480 Hz` at `0.3` + `720→960 Hz` octave at `0.13`) for strong phone-speaker audibility (~10× perceived lift), lowered ONLY `triggerBerryFeedback()` by 20% (`0.046→0.037`, `0.032→0.026`), and bumped SW cache (`berryjob-static-v13`)
