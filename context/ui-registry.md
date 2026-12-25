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
- Left panel: `landing-hero-glow`, warm NL job search badge, built-in Muse assistant highlight (no API keys or setup jargon).
- Right panel: Email/password Sign in, Sign up, and Magic Link tabs powered by Supabase Email Auth + inline status/error banners.

### OAuthConsentCard

File: `components/auth/OAuthConsentCard.tsx`
- Single centered card (`max-w-lg rounded-2xl border border-border bg-surface p-8 shadow-card`).
- Friendly "Connect to BerryJob" heading, plain-language bullet list of what Muse can do, big **Approve & Connect** / **Not now** buttons.
- Technical scopes & redirect URI tucked inside a collapsed `<details>` (`Technical details`).
### ProfileAttentionBanner

File: `components/profile/ProfileAttentionBanner.tsx`
- Pure SVG completion ring (`h-[88px] w-[88px]`, radius `34`, `strokeWidth="8"`, `var(--color-accent)` stroke).
- Missing-field badges: `rounded-sm bg-warning px-2 py-0.5 text-xs font-medium text-warning-foreground`.
- Returns `null` at 100% completion.

### MuseConnectorCard

File: `components/profile/MuseConnectorCard.tsx`
- Outer card: `rounded-2xl border border-border bg-surface p-6 shadow-card`.
- Zero-jargon 1-click onboarding: single primary **Connect to Muse** button (`bg-accent text-accent-foreground`) synchronously copies the setup prompt AND opens `https://muse.ai/` in a new tab, then reveals a calm 2-step guide box (`bg-accent-muted`).
- When connected (`supabase.auth.oauth.listGrants()` returns grants): green `Connected` badge (`bg-success-lightest text-success-foreground`), **Open Muse** primary link, and **Disconnect** button. Fails silently if `listGrants()` errors.
- Collapsed `<details>` (`Advanced setup details`) holds the raw MCP server URL, copy buttons, 9 tool badges, and per-client revoke controls.

### ResumeSection

File: `components/profile/ResumeSection.tsx`
- Dashed drag-and-drop zone: switches `border-border bg-surface-secondary` -> `border-accent bg-accent-muted` while dragging.
- Action row: **Auto-fill Profile with Muse** (`bg-accent text-accent-foreground`, copies prompt + opens `https://muse.ai/` in one click) + **Generate Base Resume PDF** (secondary button).

### ProfileForm

File: `components/profile/ProfileForm.tsx`
- 5 bordered sections (`Personal Info`, `Professional Info & Netherlands Track`, `Work Experience`, `Education`, `Job Preferences`) inside `rounded-2xl border border-border bg-surface shadow-card`.
- Includes NL `education_track` (`MBO` / `HBO` / `WO` / `Other`), `seeking_internship` checkbox, and `TagInput` chips (`bg-accent-light text-accent`).
- Exposes `ProfileFormHandle` (`applyExtracted`) via `useImperativeHandle`.

### ProfilePageClient

File: `components/profile/ProfilePageClient.tsx`
- Thin client wrapper using `useRef<ProfileFormHandle>` connecting `MuseConnectorCard`, `ResumeSection`, and `ProfileForm`.
### Job Details Components

Files: `components/job-details/{JobActions,JobInfo,MatchScore,JobDescription,CopyMusePromptButton,CompanyResearch,TailorResumeCard}.tsx`
- Centered narrow layout (`max-w-[820px]`), cards use `rounded-2xl border border-border bg-surface p-6 shadow-card`.
- `CopyMusePromptButton`: 1-click button that synchronously copies the prompt and opens `https://muse.ai/` in a new tab (optional `openMuse`, default `true`), showing `Opened Muse! Just paste` confirmation.
- `CompanyResearch` renders all 9 dossier fields (`companyOverview`, `whyThisRole`, `techStack`, `yourEdge`, `gapsToAddress`, `culture`, `smartQuestions`, `interviewPrep`, `sources`) + `CopyMusePromptButton` (`Research with Muse` / `Refresh with Muse`).
- `TailorResumeCard` runs `POST /api/resume/tailor`, displays tailored badge & PDF link, opens Muse via `CopyMusePromptButton` (`Tailor with Muse`), and edits/saves cover letters.

### Dashboard Components

Files: `components/dashboard/{StatsBar,RecentActivity,AnalyticsCharts}.tsx`
- `StatsBar`: 4-col grid of KPI cards with `bg-success-lightest text-success-darker` badge.
- `RecentActivity`: merged feed (`job_found`, `researched`, `applied`) with token-driven dots.
- `AnalyticsCharts`: 3 named Recharts exports using `var(--color-*)` tokens and calm empty states.

### TrackerBoard

File: `components/tracker/TrackerBoard.tsx`
- Quick-save strip for `new` jobs + 5 Kanban columns (`saved`, `applied`, `interview`, `offer`, `rejected`).
- Supports HTML5 drag-and-drop AND status dropdown with optimistic updates and inline notes editor.
