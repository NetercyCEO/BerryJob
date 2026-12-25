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
- Links: `Dashboard`, `Find Jobs`, `Tracker`, `Profile` (`text-accent` active, `text-text-dark` inactive).
- Signed-out CTA: `landing-button-primary`. Signed-in actions: profile icon link + sign-out button.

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
- Left panel: `landing-hero-glow`, Google OAuth badge, BYOK Muse AI notice.
- Right panel: Single **Continue with Google** action linking to `/api/auth/oauth/google` + inline error banner.
### ProfileAttentionBanner

File: `components/profile/ProfileAttentionBanner.tsx`
- Pure SVG completion ring (`h-[88px] w-[88px]`, radius `34`, `strokeWidth="8"`, `var(--color-accent)` stroke).
- Missing-field badges: `rounded-sm bg-warning px-2 py-0.5 text-xs font-medium text-warning-foreground`.
- Returns `null` at 100% completion.

### MuseKeyCard

File: `components/profile/MuseKeyCard.tsx`
- Outer card: `rounded-2xl border border-border bg-surface p-6 shadow-card`.
- Status badge: `bg-success-lightest text-success-foreground` when connected (`Connected ••••XXXX`), `bg-warning text-warning-foreground` when missing.
- Password-masked key input with Eye/EyeOff toggle, model datalist (`muse-spark`, `muse-wonder`, `muse-ember`), Save/Disconnect actions.

### ResumeSection

File: `components/profile/ResumeSection.tsx`
- Dashed drag-and-drop zone: switches `border-border bg-surface-secondary` -> `border-accent bg-accent-muted` while dragging.
- Action row: `Extract Profile with Muse AI` (`bg-accent text-accent-foreground`) + `Generate Resume from Profile (Muse AI)` (secondary button). Both disabled with hint when `!hasMuseKey`.

### ProfileForm

File: `components/profile/ProfileForm.tsx`
- 5 bordered sections (`Personal Info`, `Professional Info & Netherlands Track`, `Work Experience`, `Education`, `Job Preferences`) inside `rounded-2xl border border-border bg-surface shadow-card`.
- Includes NL `education_track` (`MBO` / `HBO` / `WO` / `Other`), `seeking_internship` checkbox, and `TagInput` chips (`bg-accent-light text-accent`).
- Exposes `ProfileFormHandle` (`applyExtracted`) via `useImperativeHandle`.

### ProfilePageClient

File: `components/profile/ProfilePageClient.tsx`
- Thin client wrapper holding `hasMuseKey` state and `useRef<ProfileFormHandle>` connecting `MuseKeyCard`, `ResumeSection`, and `ProfileForm`.
### Job Details Components

Files: `components/job-details/{JobActions,JobInfo,MatchScore,JobDescription,CopyMusePromptButton,CompanyResearch,TailorResumeCard}.tsx`
- Centered narrow layout (`max-w-[820px]`), cards use `rounded-2xl border border-border bg-surface p-6 shadow-card`.
- `CompanyResearch` renders all 9 dossier fields (`companyOverview`, `whyThisRole`, `techStack`, `yourEdge`, `gapsToAddress`, `culture`, `smartQuestions`, `interviewPrep`, `sources`) + `CopyMusePromptButton`.
- `TailorResumeCard` runs `POST /api/resume/tailor`, displays tailored badge & PDF link, copies Muse deep-tailoring prompt, and edits/saves cover letters.

### Dashboard Components

Files: `components/dashboard/{StatsBar,RecentActivity,AnalyticsCharts}.tsx`
- `StatsBar`: 4-col grid of KPI cards with `bg-success-lightest text-success-darker` badge.
- `RecentActivity`: merged feed (`job_found`, `researched`, `applied`) with token-driven dots.
- `AnalyticsCharts`: 3 named Recharts exports using `var(--color-*)` tokens and calm empty states.

### TrackerBoard

File: `components/tracker/TrackerBoard.tsx`
- Quick-save strip for `new` jobs + 5 Kanban columns (`saved`, `applied`, `interview`, `offer`, `rejected`).
- Supports HTML5 drag-and-drop AND status dropdown with optimistic updates and inline notes editor.
