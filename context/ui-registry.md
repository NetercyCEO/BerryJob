# UI Registry

Living document tracking built UI components and their token-driven classes. Check here before creating a new component so styling stays consistent across sessions.

---

## Components

### PageLoader, Toaster & ExperienceProvider

Files: `components/layout/PageLoader.tsx`, `components/layout/Toaster.tsx`, `lib/toast.ts`, `components/layout/ExperienceProvider.tsx`, `components/layout/IOSHapticOverlay.tsx`, `lib/feedback.ts`, `lib/routes.ts`, `lib/gpuProfile.ts`, `lib/gpu.ts`, `lib/sceneReady.ts`
- Airy GPU-composited transition loader featuring the interactive live 3D hazelnut cocoa jar (`CocoaJar3D immediate interactive` with tap-to-jump lid physics) above the `BerryJob` Cormorant Garamond wordmark, progress bar, percentage, **3-second minimum display duration**, hard 6.5s safety cap, and reduced-motion instant exit (`role="status" aria-label="Loading BerryJob"`).
- Plays **only** when transitioning from `/` or `/login` into an account route (`/dashboard`, `/find-jobs`, `/tracker`, `/profile`), or once per session on a direct initial load into an account route — never on `/`, `/login`, between account tabs, or during searches.
- Mounts `<Navbar isAuthenticated />` persistently across account routes via `lib/routes.ts`, wraps account route `{children}` in a keyed `<div key={pathname} className="animate-fg-route flex flex-1 flex-col">`, and mounts the global `<Toaster />` glass pill toast stack (`lib/toast.ts` `showToast`, supporting `default` / `success` / `error` tones, tactile chimes, and Undo action buttons via `<HapticBox>`, positioned dock-safe at `bottom-[calc(7.25rem+env(safe-area-inset-bottom))]` on mobile and top-right on desktop).
- FlowGen-adapted Web Audio tactile chimes (1150 Hz low-pass sine waves, persisted `localStorage` mute toggle) gated strictly by trusted user activation (zero autoplay console warnings, 50ms dedupe, synchronous iOS first-tap hardware prime) + cross-platform haptics (Android `navigator.vibrate`, iOS 17.4+ `<input type="checkbox" switch>` Taptic Engine overlay with Tailwind v4 `input[type="checkbox"][switch]` native WebKit appearance preservation).

### Shared Editorial UI Primitives

Files: `components/ui/MatchRing.tsx`, `components/ui/CompanyMonogram.tsx`
- `MatchRing`: SVG circular berry progress ring (`stroke="var(--color-accent)"` on `var(--color-border-light)`) with centered `tabular-nums` score (`{score}` or `{score}%` when `size >= 44`) and optional 600ms reduced-motion-safe ease-out mount animation (`animate`).
- `CompanyMonogram`: Curated Cormorant Garamond initial tile (`sm` 32px / `md` 40px / `lg` 48px) styled with `rounded-xl border border-accent/15 bg-accent-muted text-accent`.

### 3D Sculptures & Favicons (Three.js WebGPU/TSL)

Files: `components/3d/BerryCluster3D.tsx`, `components/3d/BerryLogo3D.tsx`, `components/3d/CocoaJar3D.tsx`, `lib/berry-icon.tsx`, `app/icon.svg`, `app/apple-icon.tsx`
- Lightweight procedural `three/webgpu` + `three/tsl` sculptures inspired by the berries & hazelnut cocoa jar aesthetic (WebGPU → WebGL2 smart fallback, `IntersectionObserver` + `document.hidden` pause, glossy inline SVG fallback).
- `BerryCluster3D` features a FlowGen-inspired TSL diamond/pixel spark particle system (`InstancedMesh` of `OctahedronGeometry` facets with `MeshBasicNodeMaterial` rim + glint + burst flare in berry-ruby, warm berry-gold, and soft violet-plum; `high: 90` / `medium: 60` / `low: 36` instances) with ambient upward orbital swirl and a radial shatter explosion on tap/Enter/Space (plus a gentle reveal burst on mount), synced with squash-bounce, `triggerBerryFeedback()`, and sibling `<IOSHapticOverlay />`.
- `BerryLogo3D` is a compact spinning `h-10 w-10 md:h-11 md:w-11` 3D berry cluster used as the site logo (`Logo.tsx`).
- `lib/berry-icon.tsx` renders the shared dark grey charcoal default and warm porcelain light berry icons/SVG favicons; `app/icon.svg` defaults to dark grey and switches to light via `@media (prefers-color-scheme: light)`, and `app/apple-icon.tsx` renders the full-bleed 180×180 dark grey berry iOS touch icon.
- `CocoaJar3D` supports `immediate`, `interactive`, and `className` props with frame-rate-independent spring/gravity lid jump, spin, alternating tilt, rim landing bounce, jar-body squash-and-stretch recoil, and reactive SVG fallback on tap (supporting rapid juggling taps on both Login and `PageLoader`).

### Logo

File: `components/layout/Logo.tsx`
- Live spinning 3D berry cluster mark (`BerryLogo3D`, dynamic `ssr: false` with `Berry3DMarkSvg` fallback) sized `h-10 w-10 md:h-11 md:w-11`.
- Optional `showWordmark?: boolean` defaults to `false` so the top account header renders only the clean 3D berry mark (keeping `aria-label="BerryJob home"` and sibling `<IOSHapticOverlay />`), while Login opts in with `showWordmark`.

### Navbar

File: `components/layout/Navbar.tsx`, `components/layout/PwaInstallButton.tsx`
- Minimal sticky frosted header (`.glass-nav`): pure 3D berry `<Logo />` on the left, empty center on desktop, and balanced `h-10 w-10` circular icon controls on the right (`gap-1.5 sm:gap-2`: compact `<GeminiUsageBar />` quota ring on `/profile` and `/find-jobs*`, universal browser `PwaInstallButton`, `ThemeToggle`, Sound toggle, and icon-only `Sign out`).
- **Desktop Bottom Floating Pill (`hidden md:flex`)**: FlowGen-inspired bottom-center `.glass-dock` (`bottom-6`), featuring an `↑` scroll-to-top button + hairline vertical divider + generous `px-5 py-2.5` nav tabs (`Dashboard`, `Find Jobs`, `Tracker`, `Profile`) with slow GPU-composited gliding pills (`550ms` hover in `bg-accent-muted`, `600ms` active in `bg-accent-light`, `cubic-bezier(0.22, 1, 0.36, 1)`, optimistic `pendingNav`, `prefetch`).
- **Mobile Bottom Floating Curved Dock (`md:hidden`)**: compact (`max-w-[300px]`, `min-h-12` targets) icon-only `.glass-dock` lifted into the thumb zone (`pb-[calc(2.5rem+env(safe-area-inset-bottom))]`), with `600ms` gliding active pill and sibling `<IOSHapticOverlay />`. All 5 account pages and shimmer `loading.tsx` skeletons use `pb-36 md:pb-24` bottom clearance.

### PWA Support

Files: `app/manifest.webmanifest/route.ts`, `app/icons/[size]/route.tsx`, `lib/berry-icon.tsx`, `lib/pwa.ts`, `lib/theme.ts`, `components/layout/PwaInstallButton.tsx`, `components/layout/InstallAppModal.tsx`, `public/sw.js`, `next.config.ts`, `app/layout.tsx`, `components/layout/ExperienceProvider.tsx`
- Full installable PWA for iOS Safari, Android Chrome, and Desktop Chrome/Edge (`standalone` display, dynamic `/manifest.webmanifest` resolving `?theme=` → `berryjob_theme` cookie → `Sec-CH-Prefers-Color-Scheme` → `"dark"` default, `Accept-CH: Sec-CH-Prefers-Color-Scheme`, dark grey & light cream `192`/`512`/`maskable-512` PNG icons, `apple-180-{dark,light}` touch icons, and `favicon-{dark,light}` SVG favicons).
- `lib/pwa.ts` captures `beforeinstallprompt` globally, tracks standalone/installed status, and drives both `PwaInstallButton` (universal `h-10 w-10` circular button shown on all browsers when not installed) and `InstallAppModal` (minimal rounded-`[28px]` dialog with dark/light icon preview, `X` close, `Download the app` CTA, and platform-specific fallback hint). Auto-opens once per browser session on account routes after `PageLoader` exits; never auto-opens on `/` or `/login`.
- `lib/theme.ts` and `ExperienceProvider.tsx` keep the `berryjob_theme` cookie, `theme-color` meta tags, favicon, `apple-touch-icon`, and manifest `<link>` synced on both OS theme changes and manual `ThemeToggle` overrides.
- Lightweight network-first/stale-while-revalidate Service Worker (`berryjob-static-v12`) caching static assets only (never caches `/api/*`, `/callback`, `/login`, or HTML navigations) and precaching both dark and light berry icons.

### GeminiUsageBar

File: `components/layout/GeminiUsageBar.tsx`
- Compact `h-10 w-10` circular **AI Quota Ring** button mounted in the top-right header ONLY on `/find-jobs*` and `/profile`, showing a 20px SVG berry/error ring around a `Sparkles` icon wrapped in `<HapticBox>`.
- Tapping opens an opaque `bg-surface` popover clamped inside the mobile viewport (`fixed right-4 top-[calc(4.5rem+env(safe-area-inset-top))] w-[min(15.5rem,calc(100vw-2rem))]` on mobile, `sm:absolute sm:right-0 sm:top-12 sm:w-56` on desktop), showing a two-column header (`XX% left` and `rem / limit`), progress bar, and `Resets in Xh Ym`, closing on outside click or `Escape`.
- Exports `notifyGeminiUsageUpdated()` to trigger instant refresh after any AI API call.

### Footer

File: `components/layout/Footer.tsx`
- Shell: `border-x border-b border-border bg-surface`, horizontal flex layout matching Navbar width.

### Landing Hero

Files: `app/page.tsx`, `components/homepage/Hero.tsx`, `components/homepage/LandingMotion.tsx`
- Ultra-minimal single-screen `min-h-[100svh]` welcome view with **no navbar, no footer, and no extra sections**.
- Includes subtle top-left **Download** icon button (browser mode only, via `lib/pwa.ts`, no auto pop-up on landing), top-right **Sound On/Off** & **Theme** icon buttons, eyebrow pill, `Cormorant Garamond` headline with italic berry accent, 1-line subtitle, single berry **`Get Started`** pill CTA (to `/login`, or **`Open Dashboard`** to `/dashboard` when signed in), and interactive `BerryCluster3D` centerpiece with TSL diamond sparks & tap shatter.

### LoginCard

File: `components/auth/LoginCard.tsx`
- Full-viewport `min-h-[100svh]` auth screen (`app/(auth)/login/page.tsx` renders without navbar/footer).
- Two-panel shell: `rounded-[24px] border border-border bg-surface shadow-card`.
- Left panel: `landing-hero-glow`, `<Logo href="/" showWordmark />`, `<ThemeToggle />`, compact mobile `CocoaJar3D` (`h-[150px] sm:h-[200px] lg:h-[280px]`), and 1-line editorial welcome.
- Right panel: 2-tab sliding pill switcher (`Sign in` | `Sign up`, `520ms` glide; Magic link removed) powered by Supabase Email Auth, using clean `sr-only` labels + in-field placeholders, `rounded-full` berry CTA button, and inline status/error banners.

### ProfileAttentionBanner

File: `components/profile/ProfileAttentionBanner.tsx`
- Inline editorial `<header>`: serif `.page-title` `"Profile"` + subtle sentence-case 1-line next-up hint on the left, compact animated `<MatchRing score={completionPercent} size={42} animate />` (or quiet `"Complete"` pill at 100%) on the right.

### ResumeSection

File: `components/profile/ResumeSection.tsx`
- When no CV is uploaded: dashed PDF dropzone + `rounded-full` `"Select PDF"` button and quiet `"Generate PDF"` action.
- When a CV is on file: compact **CV file chip** (`FileText` + filename, quiet `rounded-full` `View`, `Replace`, `Generate PDF` actions) + single primary filled berry `rounded-full` **`Auto-fill from CV`** CTA. Success feedback fires via `showToast(..., { tone: "success" })`.

### ProfileForm

File: `components/profile/ProfileForm.tsx`
- Focused single-column layout (`max-w-3xl`, `pb-36 md:pb-24`) inside one clean card (flattened nested borders, no `"Your Essentials"` header box), using `sr-only` labels + in-field placeholders and `rounded-full` buttons.
- 3 hairline-separated (`divide-y divide-border/70`) collapsible `<details>` drawers (`Work Experience` with borderless hairline-separated roles, `Education`, `Contact & Preferences`).
- Tracks `isDirty` to reveal a single floating glass **`Save changes`** berry pill above the mobile/desktop bottom nav (`fixed bottom-[calc(7.25rem+env(safe-area-inset-bottom))] md:bottom-24`) with `<HapticBox>`, firing `showToast({ message: "Profile saved", tone: "success" })` on save (no duplicate static bottom button).
- `TagInput` `"Add"` buttons turn berry accent (`bg-accent text-accent-foreground`) when typing (`draft.trim().length > 0`) and stay muted/disabled when empty.

### Find Jobs Components

Files: `app/find-jobs/page.tsx`, `components/find-jobs/{FindJobsClient,SearchControls,JobFilters,JobsTable,JobsPagination}.tsx`
- Focused `max-w-5xl` container with `pb-36 md:pb-24` clearance and `.page-title` serif heading.
- `SearchControls`: Mobile collapsed search pill (`md:hidden`) opening a modal bottom sheet (`fixed inset-0 z-50`); desktop Airbnb-style segmented search pill (`Role | divider | City | Find Jobs`) with quiet Stage/MBO toggles & CV chips below; calm 3-step inline progress indicator (`Finding roles` -> `Checking openings` -> `Scoring your match`) and toast feedback.
- `JobFilters`: Single calm row (`All`, `Best matches (70%+)`, `More filters` expanding keyword/MBO/Type/Sort controls).
- `JobsTable`: Curated mobile & desktop cards with `<CompanyMonogram size="md" />`, right-aligned berry `<MatchRing size={36} />`, hidden `"new"` status badge, neutral Stage/MBO badges, berry `"Tailored"`, `.card-lift` hover lift, 30ms staggered `.animate-fg-fade`, and curated `"No matches yet"` empty state.
- `JobsPagination`: Centered arrow-only pagination (`ChevronLeft` / `ChevronRight` `h-8 w-8 sm:h-9 sm:w-9 rounded-full` icon buttons + compact wrapping rounded page pills wrapped in `<HapticBox overlayClassName="rounded-full">`), showing 5 jobs per page (`JOBS_PAGE_SIZE = 5` in `lib/utils.ts`) with deterministic tie-breaker sorting (`found_at`, `id`) and smooth scroll-to-top on page change.

### ProfilePageClient

File: `components/profile/ProfilePageClient.tsx`
- Thin client wrapper rendering `ResumeSection` and `ProfileForm` (`key={profile?.updated_at ?? "empty"}` so `router.refresh()` immediately hydrates extracted fields).

### Job Details Components

Files: `app/find-jobs/[id]/page.tsx`, `components/job-details/{JobActions,JobInfo,MatchScore,JobDescription,CompanyResearch,TailorResumeCard,ApplyOptionsCard}.tsx`
- Desktop 2-column sticky layout (`max-w-5xl`, `lg:grid-cols-[minmax(0,1fr)_320px]`, `pb-36 md:pb-24`) with `<JobSummarySidebar />` (`lg:sticky lg:top-24`) holding animated `<MatchRing size={52} />`, single primary filled berry **`Apply`** CTA, `"Mark as applied"`, and segmented status pills.
- `JobActions`: `rounded-full` `"Jobs"` back pill + `•••` glass popover (`Open original post`, `Remove job` with 4.2s delayed delete & `showToast` Undo action).
- `JobInfo`: `.page-title` + `<CompanyMonogram size="lg" />` + single inline editorial meta row (location · type · salary if present · found date), mobile `<MatchRing size={44} />`, mobile primary `Apply` CTA, and synced segmented status pills.
- `CompanyResearch` & `TailorResumeCard`: Enforce One Primary Button Rule using refined `rounded-full` secondary pills and `showToast` confirmations.
- `ApplyOptionsCard`: Single filled berry `rounded-full` **`Apply`** CTA, contextual `"Mark as applied"`, and 5 Dutch job boards tucked inside collapsed `<details>` (`"More places to apply"`).

### Dashboard Components

Files: `app/dashboard/page.tsx`, `components/dashboard/{StatsBar,RecentActivity,AnalyticsCharts}.tsx`
- Editorial `max-w-5xl` layout (`pb-36 md:pb-24`) with Europe/Amsterdam time-of-day `.page-title` greeting + calm subtitle and a single Next-Action card (only filled berry CTA on Dashboard).
- `StatsBar`: Single horizontal Pipeline card (`Saved · Applied · Interview · Offer`) linking directly to `/tracker?tab=...` with `<HapticBox>`, tabular counts (`"—"` when 0), and `Avg match` pill (`"—"` when 0).
- `RecentActivity`: Max 5 staggered items with neutral/berry dots and quiet `"View tracker →"` link.
- `AnalyticsCharts`: Collapsed `DashboardInsights` `<details>` mounting only `JobsOverTimeChart` and `MatchDistributionChart` on open with dark-mode-safe token tooltips.

### TrackerBoard

Files: `app/tracker/page.tsx`, `components/tracker/TrackerBoard.tsx`
- Reads optional `?tab=` query param into `initialTab`, uses `.page-title` serif heading + quiet `"Find jobs"` pill, and `pb-36 md:pb-24` clearance.
- Responsive `xl:` Kanban breakpoint: clean 1→2 col tabbed view below `xl:` (zero tablet overflow), 5-column drag-and-drop Kanban at `xl:`.
- Job cards feature `<CompanyMonogram size="sm" />`, `<MatchRing size={32} />`, `.card-lift`, italic 1-line note preview, contextual next-step pill (`Mark applied →` / `Got interview →` / `Got offer →`), and `•••` 5-stage popover (elevating the active card to `z-50`, flipping upward near the bottom of the viewport, and dismissing via `pointerdown` outside / `Escape`), with `showToast` feedback.
- Redesigned `"New Matches"` 3-card section below the board (`md:grid-cols-3`) with subtle secondary-to-berry `"Save"` pills.
