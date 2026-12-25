# UI Registry

Living document tracking built UI components and their token-driven classes. Check here before creating a new component so styling stays consistent across sessions.

---

## Components

### Logo

File: `components/layout/Logo.tsx`
- Inline SVG mark inside `logo-gradient flex h-9 w-9 items-center justify-center rounded-[10px] shadow-card`.
- Wordmark: `text-[19px] font-bold leading-7 tracking-[-0.02em] text-text-darkest`.

### Navbar

File: `components/layout/Navbar.tsx`
- Top bar: `border-b border-border bg-surface`, inner `mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8`.
- Mounts `GeminiUsageBar` above the nav row when `isAuthenticated` is `true`.
- Links: `Dashboard`, `Find Jobs`, `Tracker`, `Profile` (`text-accent` active, `text-text-dark` inactive).
- Signed-out CTA: `landing-button-primary`. Signed-in actions: profile icon link + sign-out button.

### GeminiUsageBar

File: `components/layout/GeminiUsageBar.tsx`
- Slim authenticated top strip (`border-b border-border bg-surface-secondary text-xs text-text-secondary`) displaying remaining daily free-tier requests (`requestsRemainingToday / dailyRequestLimit`, default `100`, configurable via `GEMINI_FREE_DAILY_LIMIT`), visual progress bar, exact `totalTokensToday` used (in/out tooltip), live status pill, midnight PT reset countdown, and 1-click **Check Free Plan in AI Studio** link (`https://aistudio.google.com/usage`).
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
- `ApplyOptionsCard`: 1-click **Check Live Links on Google** button calling `POST /api/jobs/[id]/verify-links` (Gemini Google Search grounding + live HTTP availability badges: `Live & Open`, `Open to verify`, `Site temporarily down`, `Closed / Expired`), plus instant Dutch job board quick-search pills (Google Jobs, Indeed NL, Nationale Vacaturebank, Jobbird, Werkzoeken.nl, company careers).

### Dashboard Components

Files: `components/dashboard/{StatsBar,RecentActivity,AnalyticsCharts}.tsx`
- `StatsBar`: 4-col grid of KPI cards with `bg-success-lightest text-success-darker` badge.
- `RecentActivity`: merged feed (`job_found`, `researched`, `applied`) with token-driven dots.
- `AnalyticsCharts`: 3 named Recharts exports using `var(--color-*)` tokens and calm empty states.

### TrackerBoard

File: `components/tracker/TrackerBoard.tsx`
- Quick-save strip for `new` jobs + 5 Kanban columns (`saved`, `applied`, `interview`, `offer`, `rejected`).
- Supports HTML5 drag-and-drop AND status dropdown with optimistic updates and inline notes editor.
