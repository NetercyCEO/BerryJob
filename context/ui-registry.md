# UI Registry

Living document tracking built UI components and their token-driven classes. Check here before creating a new component so styling stays consistent across sessions.

---

## Components

### PageLoader & ExperienceProvider

Files: `components/layout/PageLoader.tsx`, `components/layout/ExperienceProvider.tsx`, `components/layout/IOSHapticOverlay.tsx`, `lib/feedback.ts`, `lib/routes.ts`, `lib/gpuProfile.ts`, `lib/gpu.ts`, `lib/sceneReady.ts`
- Airy porcelain-blue GPU-composited transition loader featuring the live 3D Nutella/hazelnut cocoa jar (`CocoaJar3D immediate interactive={false}`) above the `BerryJob` Cormorant Garamond wordmark, sapphire blue progress bar, percentage, **3-second minimum display duration**, hard 6.5s safety cap, and reduced-motion instant exit.
- Plays **only** when transitioning from `/` or `/login` into an account route (`/dashboard`, `/find-jobs`, `/tracker`, `/profile`), or once per session on a direct initial load into an account route — never on `/`, `/login`, between account tabs, or during searches.
- Mounts `<Navbar isAuthenticated />` persistently across account routes via `lib/routes.ts` and wraps account route `{children}` in a keyed `<div key={pathname} className="animate-fg-route flex flex-1 flex-col">` sibling so sliding nav pills glide smoothly across route changes without remounting `Navbar` or tearing down `BerryLogo3D`, paired with FlowGen-style `@keyframes fgFadeIn` / `.animate-fg-fade` / `.fg-interactive` motion utilities in `app/globals.css` (reduced-motion safe).
- FlowGen-adapted Web Audio tactile chimes (1150 Hz low-pass sine waves, persisted `localStorage` mute toggle) gated strictly by trusted user activation (zero autoplay console warnings, 50ms dedupe, synchronous iOS first-tap hardware prime) + cross-platform haptics (Android `navigator.vibrate`, iOS 17.4+ `<input type="checkbox" switch>` Taptic Engine overlay with Tailwind v4 `input[type="checkbox"][switch]` native WebKit appearance preservation).

### 3D Sculptures & Favicons (Three.js WebGPU/TSL)

Files: `components/3d/BerryCluster3D.tsx`, `components/3d/BerryLogo3D.tsx`, `components/3d/CocoaJar3D.tsx`, `app/icon.svg`, `app/apple-icon.tsx`
- Lightweight procedural `three/webgpu` + `three/tsl` sculptures inspired by the berries & hazelnut cocoa jar aesthetic (WebGPU → WebGL2 smart fallback, `IntersectionObserver` + `document.hidden` pause, glossy inline SVG fallback).
- `BerryLogo3D` is a compact spinning `h-10 w-10` 3D berry cluster used as the site logo (`Logo.tsx`).
- `app/icon.svg` and `app/apple-icon.tsx` render the matching 3D-shaded berry favicon & 180×180 iOS touch icon.
- `CocoaJar3D` supports `immediate`, `interactive`, and `className` props for instant loading display (in `PageLoader`, `app/loading.tsx`, and the 3-second `FindJobsClient` search loader).

### Logo

File: `components/layout/Logo.tsx`
- Live spinning 3D berry cluster mark (`BerryLogo3D`, dynamic `ssr: false` with `Berry3DMarkSvg` fallback).
- Wordmark: `hidden md:inline font-display text-[23px] font-semibold leading-none tracking-[-0.02em] text-text-darkest` (`Berry` + italic berry `Job` hidden on mobile so mobile shows only the 3D berry mark, keeping `aria-label="BerryJob home"`), plays `triggerLogoFeedback()`.

### Navbar

File: `components/layout/Navbar.tsx`, `components/layout/PwaInstallButton.tsx`
- Sticky cross-browser frosted header using `.glass-nav` (`-webkit-backdrop-filter` + `backdrop-filter: saturate(160%) blur(14px)` + `color-mix()` surface + warm porcelain / matte charcoal scrollbar styling in `app/globals.css`), mounted persistently in `ExperienceProvider` on account routes.
- Mounts `GeminiUsageBar` **below** the main `h-16` nav row **only** on `/profile` and `/find-jobs*`.
- Desktop nav track uses slow GPU-composited gliding backdrop pills (`550ms` hover pill in `bg-accent-muted`, `600ms` active pill in `bg-accent-light`, `cubic-bezier(0.22, 1, 0.36, 1)`, `backface-hidden`) measured via `el.offsetLeft`/`offsetWidth` + `ResizeObserver` + `document.fonts.ready`.
- Includes `PwaInstallButton` (iOS Safari Share → Add to Home Screen popover; Chrome/Edge/Android use the native install prompt without `beforeinstallprompt.preventDefault()`), `ThemeToggle` (`lib/theme.ts`, Sun/Moon light/dark switch with FlowGen-inspired matte charcoal gray dark mode), and persistent **Sound On/Off** icon button.
- On mobile (`md:hidden`) when authenticated, renders a compact (`max-w-[290px]`) curved floating `.glass-dock` icon-only bottom navigation bar lifted into the thumb zone (`pb-[calc(2.5rem+env(safe-area-inset-bottom))]`, with `pb-36 md:pb-8` on all account `<main>` pages and skeletons), featuring `h-5 w-5` icons (`aria-label`/`title`/`aria-current`), a single sliding `600ms` active pill, and sibling `<IOSHapticOverlay />`.

### PWA Support

Files: `app/manifest.ts`, `app/icons/[size]/route.tsx`, `public/sw.js`, `next.config.ts`, `app/layout.tsx`, `components/layout/ExperienceProvider.tsx`
- Full installable PWA for iOS Safari, Android Chrome, and Desktop Chrome/Edge (`standalone` display, `/manifest.webmanifest`, dynamic `192`/`512`/`maskable-512` red berry PNG icons).
- Lightweight network-first/stale-while-revalidate Service Worker caching static assets only (never caches `/api/*`, `/callback`, `/login`, or HTML navigations).

### GeminiUsageBar

File: `components/layout/GeminiUsageBar.tsx`
- Minimal, responsive quota strip shown **only** on `/find-jobs` (including `/find-jobs/[id]`) and `/profile`, with a matching-height slim loading skeleton to prevent CLS.
- Displays only the `Sparkles` icon, responsive `bg-accent` progress bar (`h-1.5 flex-1 max-w-[96px] sm:max-w-[140px]`), compact percentage + count (`XX% (rem/limit)`), and compact reset countdown (`Xh Ym` on mobile, `Resets in Xh Ym` on `sm:` desktop). Zero `"AI Quota"` label, status pills, token counts, or overflow on 320px–390px viewports.
- Exports `notifyGeminiUsageUpdated()` to trigger instant refresh after any AI API call.

### Footer

File: `components/layout/Footer.tsx`
- Shell: `border-x border-b border-border bg-surface`, horizontal flex layout matching Navbar width.

### Landing Hero

Files: `app/page.tsx`, `components/homepage/Hero.tsx`, `components/homepage/LandingMotion.tsx`
- Ultra-minimal single-screen `min-h-[100svh]` welcome view with **no navbar, no footer, and no extra sections**.
- Includes subtle top-right **Sound On/Off** icon button (`isSoundEnabled` / `setSoundEnabled`), eyebrow pill, `Cormorant Garamond` headline with italic berry accent, 1-line subtitle, single berry **`Get Started`** pill CTA (to `/login`, or **`Open Dashboard`** to `/dashboard` when signed in), and interactive `BerryCluster3D` centerpiece (`Tap the berry`).

### LoginCard

File: `components/auth/LoginCard.tsx`
- Full-viewport `min-h-[100svh]` auth screen (`app/(auth)/login/page.tsx` renders without navbar/footer).
- Two-panel shell: `rounded-[24px] border border-border bg-surface shadow-card`.
- Left panel: `landing-hero-glow`, `<Logo href="/" />`, interactive `CocoaJar3D` (`Tap the jar`), and 1-line editorial welcome (*"Your calm space for Dutch roles & internships."*).
- Right panel: Email/password Sign in, Sign up, and Magic Link tabs powered by Supabase Email Auth, using clean `sr-only` labels + in-field placeholders (`Email`, `Password (6+ characters)`), `rounded-full` berry CTA button, and inline status/error banners.

### ProfileAttentionBanner

File: `components/profile/ProfileAttentionBanner.tsx`
- Calm inline completion strip (`Profile progress` + percentage + thin `bg-accent` progress bar + friendly sentence-case next steps, up to 3 items with `+ N more`). Zero orange warning pills.
- Returns `null` at 100% completion.

### ResumeSection

File: `components/profile/ResumeSection.tsx`
- Step 1 card (`Step 1 · Your CV`) with compact dashed drag-and-drop zone (`border-border bg-surface-secondary` -> `border-accent bg-accent-muted` while dragging).
- Header actions: quiet **`View PDF`** link (when uploaded) + quiet **`Generate PDF`** pill button.
- Single prominent `rounded-full` berry primary CTA when a PDF is on file: **`Auto-fill Profile from Resume`** (`POST /api/profile/extract`).

### ProfileForm

File: `components/profile/ProfileForm.tsx`
- Focused single-column layout (`max-w-3xl` in `app/profile/page.tsx`) with clean in-field placeholders, `sr-only` accessible labels on every field (zero visible above-field label clutter), and descriptive disabled placeholder `<option value="">` entries on all `<select>` inputs (`text-text-muted` when empty, `text-text-primary` when selected).
- **Always visible — Your Essentials**: `Full name`, `Location (e.g. Amsterdam)`, `Current role or study`, `Education track (MBO / HBO / WO)`, interactive **`Looking for an internship (Stage)`** pill toggle, `Job titles seeking` chips, and `Skills` chips.
- **3 collapsible `<details>` drawers** (closed by default, showing live counts/summaries only when populated): `Work Experience`, `Education`, and `Contact & Preferences` (Email, Phone, Portfolio URL with `https://` normalization, Work Auth, Experience Level, Years Exp, Industries, Preferred Cities, Remote Preference, Salary / Stage Stipend, Cover Letter Tone).

### Find Jobs Components

Files: `app/find-jobs/page.tsx`, `components/find-jobs/{SearchControls,JobFilters,JobsTable,JobsPagination}.tsx`
- Focused `max-w-5xl` container.
- `SearchControls`: Clean 1-row search bar (`What role?` + `City (optional)` + berry pill **`Find Jobs`**), 1-tap pill toggles (**`Internship (Stage)`**, **`Accepts MBO`**), and clickable `From your CV` suggestion chips.
- `JobFilters`: 1-tap quick-filter pills (**`All`**, **`Best Matches (70%+)`**, **`Internships`**, **`Accepts MBO`**) + right-aligned **`More filters`** toggle revealing keyword search, MBO status select, Role Type select, and Sort select.
- `JobsTable`: Responsive dual view — tappable **mobile cards** (`md:hidden`, zero horizontal scrolling) and airy **4-column desktop table** (`hidden md:block`: `Role & Company`, `Match`, `Status`, `Found`), hiding noisy `MBO ?` badges, showing salary inline only when present, and omitting external attribution footer copy.
- `JobsPagination`: Centered arrow-only pagination (`ChevronLeft` / `ChevronRight` `h-9 w-9 rounded-full` icon buttons + rounded page pills wrapped in `<HapticBox overlayClassName="rounded-full">` with `triggerNavFeedback()`), with no result-range counter or `Prev`/`Next` text.

### ProfilePageClient

File: `components/profile/ProfilePageClient.tsx`
- Thin client wrapper rendering `ResumeSection` and `ProfileForm` (`key={profile?.updated_at ?? "empty"}` so `router.refresh()` immediately hydrates extracted fields).
### Job Details Components

Files: `components/job-details/{JobActions,JobInfo,MatchScore,JobDescription,CompanyResearch,TailorResumeCard,ApplyOptionsCard}.tsx`
- Centered narrow layout (`max-w-[820px]`), cards use `rounded-2xl border border-border bg-surface p-6 shadow-card`.
- `CompanyResearch` (client component): 1-click **Research Company** / **Refresh Research** button calling `POST /api/jobs/[id]/research`, rendering all 9 dossier fields (`companyOverview`, `whyThisRole`, `techStack`, `yourEdge`, `gapsToAddress`, `culture`, `smartQuestions`, `interviewPrep`, `sources`).
- `JobDescription` (client component): displays a clean **Job Summary** card (2–3 sentence English summary + structured `What you'll do`, `What they're looking for`, `Nice to have`, and `Perks & details` bullets), auto-summarizing legacy saved jobs once via `POST /api/jobs/[id]/summarize` and caching in Supabase (`about_company` + bullet columns), with the original full posting tucked inside a collapsed `Read original full description` drawer.
- `TailorResumeCard`: 1-click **Tailor Resume & Cover Letter** button calling `POST /api/resume/tailor`, immediately populating the cover letter textarea, opening the tailored PDF, and displaying the tailored badge.
- `ApplyOptionsCard`: primary 1-click **Search & Apply on Google ({company})** button (zero AI tokens), secondary **Open Adzuna Listing** link, plus Dutch job board quick-search pills (Google Jobs, Indeed NL, Nationale Vacaturebank, Jobbird, Werkzoeken.nl).

### Dashboard Components

Files: `components/dashboard/{StatsBar,RecentActivity,AnalyticsCharts}.tsx`
- `StatsBar`: 2-col mobile / 4-col desktop grid of KPI cards with compact mobile padding and `bg-success-lightest text-success-darker` badge.
- `RecentActivity`: merged feed (`job_found`, `researched`, `applied`) with token-driven dots.
- `AnalyticsCharts`: 3 named Recharts exports using `var(--color-*)` tokens and calm empty states.

### TrackerBoard

File: `components/tracker/TrackerBoard.tsx`
- Shows the **Tracker status pills & board first**, with **Quick Save** below capped at the first 3 `new` jobs in a compact 1→3 col grid (no horizontal scroll).
- Mobile (`md:hidden`): wrapping status tab pills (`flex-wrap`, zero horizontal scroll) for `Saved`, `Applied`, `Interview`, `Offer`, `Rejected` with counts + compact cards (`line-clamp-2`, `Stage` badge, `<HapticBox>`-wrapped `Note`/`Notes` toggle, Cancel/Save buttons, and compact status dropdown on one row).
- Desktop (`hidden md:block`): 5-column Kanban board with HTML5 drag-and-drop, clean status dropdown, and `<HapticBox>`-wrapped inline notes editor.
