# UI Registry

Living document tracking built UI components and their token-driven classes. Check here before creating a new component so styling stays consistent across sessions.

---

## Components

### PageLoader & ExperienceProvider

Files: `components/layout/PageLoader.tsx`, `components/layout/ExperienceProvider.tsx`, `components/layout/IOSHapticOverlay.tsx`, `lib/feedback.ts`, `lib/gpuProfile.ts`, `lib/gpu.ts`, `lib/sceneReady.ts`
- Warm porcelain-cream GPU-composited session preloader (`BerryJob` Cormorant Garamond wordmark, berry progress bar, percentage, hard 4.2s safety cap, reduced-motion instant exit).
- FlowGen-adapted Web Audio tactile chimes (1150 Hz low-pass sine waves, persisted `localStorage` mute toggle) + cross-platform haptics (Android `navigator.vibrate`, iOS 17.4+ `<input type="checkbox" switch>` Taptic Engine overlay).

### 3D Sculptures (Three.js WebGPU/TSL)

Files: `components/3d/BerryCluster3D.tsx`, `components/3d/CocoaJar3D.tsx`
- Lightweight procedural `three/webgpu` + `three/tsl` sculptures inspired by the berries & hazelnut cocoa jar aesthetic (~3k verts, zero external GLB download, WebGPU → WebGL2 smart fallback, `IntersectionObserver` + `document.hidden` pause, inline SVG fallback).
- Interactive squash/pop physics with custom Web Audio chimes and `<IOSHapticOverlay />`.

### Logo

File: `components/layout/Logo.tsx`
- Inline SVG berry mark inside `logo-gradient flex h-9 w-9 items-center justify-center rounded-xl shadow-card`.
- Wordmark: `font-display text-[23px] font-semibold leading-none tracking-[-0.02em] text-text-darkest` (`Berry` + italic berry `Job`), plays `triggerLogoFeedback()`.

### Navbar

File: `components/layout/Navbar.tsx`
- Sticky frosted header (`sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md`).
- Mounts `GeminiUsageBar` above the nav row **only** on `/profile` and `/find-jobs*`.
- Includes persistent **Sound On/Off** icon button (`Volume2` / `VolumeX`).
- On mobile (`md:hidden`) when authenticated, renders an iOS safe-area bottom navigation bar (`pb-[env(safe-area-inset-bottom)]`) with 4 `>= 48px` tap targets and `<IOSHapticOverlay />`.

### GeminiUsageBar

File: `components/layout/GeminiUsageBar.tsx`
- Minimal, calm quota strip shown **only** on `/find-jobs` (including `/find-jobs/[id]`) and `/profile`.
- Displays `AI Quota`, thin `bg-accent` progress bar, percentage + count (`94% (94 / 100)`), and subtle reset countdown (`Resets in Xh Ym`). No status pills, token counts, or model jargon.
- Exports `notifyGeminiUsageUpdated()` to trigger instant refresh after any AI API call.

### Footer

File: `components/layout/Footer.tsx`
- Shell: `border-x border-b border-border bg-surface`, horizontal flex layout matching Navbar width.

### Homepage Sections

Files: `components/homepage/Hero.tsx`, `HowItWorks.tsx`, `Features.tsx`, `SuccessStory.tsx`, `CTASection.tsx`
- Uses shared landing helpers in `app/globals.css`: `landing-panel`, `landing-grid`, `landing-hero-glow`, `landing-divider`, `landing-button-primary`, `landing-button-secondary`, `landing-browser-shadow`, `landing-card-shadow`.
- All preview mockups (Dashboard table, Kanban preview, Company Research dossier preview) are pure token-driven JSX — no missing image assets.

### LoginCard

File: `components/auth/LoginCard.tsx`
- Two-panel shell: `rounded-[24px] border border-border bg-surface shadow-card`.
- Left panel: `landing-hero-glow`, warm NL job search badge, built-in AI assistant highlight (no API keys or setup jargon).
- Right panel: Email/password Sign in, Sign up, and Magic Link tabs powered by Supabase Email Auth + inline status/error banners.
### ProfileAttentionBanner

File: `components/profile/ProfileAttentionBanner.tsx`
- Pure SVG completion ring (`h-[88px] w-[88px]`, radius `34`, `strokeWidth="8"`, `var(--color-accent)` stroke).
- Missing-field badges: `rounded-sm bg-warning px-2 py-0.5 text-xs font-medium text-warning-foreground`.
- Returns `null` at 100% completion.

### ResumeSection

File: `components/profile/ResumeSection.tsx`
- Dashed drag-and-drop zone: switches `border-border bg-surface-secondary` -> `border-accent bg-accent-muted` while dragging.
- Action row: **Auto-fill Profile from Resume** (`bg-accent text-accent-foreground`, calls `POST /api/profile/extract` via Gemini 3.5 Flash-Lite + refreshes profile) + **Generate Base Resume PDF** (secondary button, guarded against overwriting an uploaded resume when profile is empty).

### ProfileForm

File: `components/profile/ProfileForm.tsx`
- 5 bordered sections (`Personal Info`, `Professional Info & Netherlands Track`, `Work Experience`, `Education`, `Job Preferences`) inside `rounded-2xl border border-border bg-surface shadow-card`.
- Includes NL `education_track` (`MBO` / `HBO` / `WO` / `Other`), `seeking_internship` checkbox, and `TagInput` chips (`bg-accent-light text-accent`).
- Exposes `ProfileFormHandle` (`applyExtracted`) via `useImperativeHandle`.

### ProfilePageClient

File: `components/profile/ProfilePageClient.tsx`
- Thin client wrapper rendering `ResumeSection` and `ProfileForm` (`key={profile?.updated_at ?? "empty"}` so `router.refresh()` immediately hydrates extracted fields).
### Job Details Components

Files: `components/job-details/{JobActions,JobInfo,MatchScore,JobDescription,CompanyResearch,TailorResumeCard,ApplyOptionsCard}.tsx`
- Centered narrow layout (`max-w-[820px]`), cards use `rounded-2xl border border-border bg-surface p-6 shadow-card`.
- `CompanyResearch` (client component): 1-click **Research Company** / **Refresh Research** button calling `POST /api/jobs/[id]/research`, rendering all 9 dossier fields (`companyOverview`, `whyThisRole`, `techStack`, `yourEdge`, `gapsToAddress`, `culture`, `smartQuestions`, `interviewPrep`, `sources`).
- `TailorResumeCard`: 1-click **Tailor Resume & Cover Letter** button calling `POST /api/resume/tailor`, immediately populating the cover letter textarea, opening the tailored PDF, and displaying the tailored badge.
- `ApplyOptionsCard`: primary 1-click **Search & Apply on Google ({company})** button (zero AI tokens), secondary **Open Adzuna Listing** link, plus Dutch job board quick-search pills (Google Jobs, Indeed NL, Nationale Vacaturebank, Jobbird, Werkzoeken.nl).

### Dashboard Components

Files: `components/dashboard/{StatsBar,RecentActivity,AnalyticsCharts}.tsx`
- `StatsBar`: 4-col grid of KPI cards with `bg-success-lightest text-success-darker` badge.
- `RecentActivity`: merged feed (`job_found`, `researched`, `applied`) with token-driven dots.
- `AnalyticsCharts`: 3 named Recharts exports using `var(--color-*)` tokens and calm empty states.

### TrackerBoard

File: `components/tracker/TrackerBoard.tsx`
- Quick-save strip for `new` jobs + 5 Kanban columns (`saved`, `applied`, `interview`, `offer`, `rejected`).
- Supports HTML5 drag-and-drop AND status dropdown with optimistic updates and inline notes editor.
