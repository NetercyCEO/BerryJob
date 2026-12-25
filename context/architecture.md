# Architecture

## Stack

| Layer | Tool | Purpose |
| :--- | :--- | :--- |
| Framework | Next.js 16 (App Router + `proxy.ts`) | Full-stack framework, SSR pages, API routes, Server Actions |
| Language | TypeScript (strict) | End-to-end type safety |
| Auth + DB + Storage | InsForge (`@insforge/sdk` v1.3.1) | Google OAuth (PKCE), PostgreSQL with RLS, private `resumes` storage bucket |
| AI Engine (BYOK) | Muse AI (Meta Model API `https://api.meta.ai/v1`) via `openai` SDK | Profile extraction, resume generation/tailoring, cover letters, match & MBO scoring, company dossier synthesis |
| Key Encryption | Node `crypto` (AES-256-GCM) | Encrypts each user's BYOK Muse API key using `APP_ENCRYPTION_KEY` |
| Job Discovery | Adzuna API (`nl` endpoint) | Netherlands job & internship (`stage`) listings |
| Company Research | Server-side `fetch()` + `cheerio` + Muse AI | Extracts public homepage + up to 3 internal pages and synthesizes a 9-field dossier |
| PDF Parsing | `pdf-parse@1.1.1` | Raw text extraction from uploaded PDFs (direct `lib/pdf-parse.js` import) |
| PDF Generation | `@react-pdf/renderer` | Server-side A4 PDF buffer rendering |
| Charts & Icons | `recharts`, `lucide-react` | Dashboard charts and UI icons |
| Validation | `zod` | Runtime validation of API payloads and AI JSON responses |
| Styling | Tailwind CSS v4 (`@theme` tokens) | Token-driven light SaaS UI |

---

## Folder Structure

```
/
├── AGENTS.md
├── CLAUDE.md
├── memory.md
├── proxy.ts                              -> Next.js 16 session refresh + route protection
├── context/                              -> 9 spec-driven context files
├── .agents/skills/                       -> Workflow skills (architect, imprint, recover, remember, review)
├── migrations/                           -> InsForge PostgreSQL schema + storage RLS
├── app/
│   ├── globals.css                       -> Tailwind v4 @theme design tokens + landing helpers
│   ├── layout.tsx                        -> Root layout (Inter font, metadata)
│   ├── page.tsx                          -> Homepage (/)
│   ├── (auth)/
│   │   ├── login/page.tsx                -> Google OAuth login page
│   │   └── callback/route.ts             -> PKCE OAuth callback handler
│   ├── dashboard/page.tsx                -> KPI stats, recent activity, 3 DB-driven charts
│   ├── find-jobs/
│   │   ├── page.tsx                      -> Search controls (NL/Internship/MBO) + jobs table
│   │   └── [id]/page.tsx                 -> Job details, research dossier, tailoring controls
│   ├── tracker/page.tsx                  -> Kanban Application Tracker
│   ├── profile/page.tsx                  -> Profile form, Muse BYOK key, resume management
│   └── api/
│       ├── auth/
│       │   ├── oauth/[provider]/route.ts -> Google OAuth starter (PKCE cookie)
│       │   ├── logout/route.ts           -> Clear session & redirect to /login
│       │   └── refresh/route.ts          -> Session token refresh handler
│       ├── jobs/route.ts                 -> Filtered, sorted, paginated jobs query
│       ├── agent/
│       │   ├── find/route.ts             -> Adzuna NL search + Muse AI batch scoring
│       │   └── research/route.ts         -> Server-side company research agent
│       └── resume/
│           ├── generate/route.tsx        -> Base resume PDF generation (Muse AI)
│           ├── tailor/route.tsx          -> Per-job tailored resume PDF + cover letter (Muse AI)
│           └── download/route.ts         -> Authenticated PDF download proxy
├── agent/
│   └── research.ts                       -> fetch + cheerio + Muse AI dossier synthesizer
├── actions/
│   ├── profile.ts                        -> saveProfile, saveMuseKey, deleteMuseKey, uploadResume, extractProfile
│   └── jobs.ts                           -> updateApplicationStatus, updateJobNotes
├── components/
│   ├── auth/                             -> LoginCard
│   ├── layout/                           -> Logo, Navbar, Footer
│   ├── homepage/                         -> Hero, HowItWorks, Features, SuccessStory, CTASection
│   ├── dashboard/                        -> StatsBar, RecentActivity, AnalyticsCharts
│   ├── find-jobs/                        -> SearchControls, JobFilters, JobsTable, JobsPagination, FindJobsClient
│   ├── job-details/                      -> JobActions, JobInfo, MatchScore, JobDescription, CompanyResearch, TailorResumeCard
│   ├── tracker/                          -> TrackerBoard, TrackerCard
│   └── profile/                          -> ProfileAttentionBanner, MuseKeyCard, ResumeSection, ProfileForm, ProfilePageClient
├── lib/
│   ├── insforge-client.ts                -> Browser InsForge client
│   ├── insforge-server.ts                -> Server InsForge client
│   ├── auth.ts                           -> getCurrentUser, requireUser, getPostLoginRedirectPath
│   ├── crypto.ts                         -> AES-256-GCM encryption for BYOK Muse keys
│   ├── muse.ts                           -> OpenAI-compatible Muse AI client loader
│   ├── adzuna.ts                         -> Netherlands Adzuna HTTP client
│   ├── profile-utils.ts                  -> calculateCompletion (9 required fields)
│   └── utils.ts                          -> MATCH_THRESHOLD, score color helpers, date/salary formatters
└── types/
    └── index.ts                          -> Shared TypeScript types
```

---

## System Boundaries

| Folder | Owns |
| :--- | :--- |
| `app/` | Pages and thin API route handlers. No reusable business logic. |
| `agent/` | Autonomous multi-step AI/scraping logic (no React imports). |
| `actions/` | Server Actions for UI-triggered mutations (`profile.ts`, `jobs.ts`). |
| `components/` | UI presentation and client interaction only. No direct DB calls. |
| `lib/` | External client factories, crypto, utilities, auth helpers. |
| `types/` | Shared TypeScript interfaces and union types. |

---

## Database Schema (InsForge Postgres)

1. `public.profiles` — user profile, `education_track` (`MBO`/`HBO`/`WO`/`Other`), `seeking_internship`, `resume_pdf_url`, `muse_api_key_encrypted`, `muse_key_hint`, `muse_model`, `is_complete`. Auto-created via trigger on `auth.users`.
2. `public.agent_runs` — search history (`job_title_searched`, `location_searched`, `internship_only`, `mbo_only`, `jobs_found`, `status`).
3. `public.jobs` — discovered jobs with `is_internship`, `accepts_mbo` (`yes`|`no`|`unknown`), `mbo_notes`, match breakdown, `cover_letter`, `tailored_resume_url`, `tailored_match_score`, `is_tailored`, `company_research` (jsonb), `application_status` (`new`|`saved`|`applied`|`interview`|`offer`|`rejected`), `applied_at`, `notes`.
4. `public.agent_logs` — human-readable execution logs for agent operations.
5. Private `resumes` storage bucket — `{user_id}/resume.pdf` and `{user_id}/{job_id}-tailored.pdf`, path-scoped RLS.

---

## Invariants

- Every InsForge DB query is scoped to `user_id` (or `id = user.id` on `profiles`) AND backed by RLS.
- `muse_api_key_encrypted` is **never** sent to the browser. Client components only receive `has_muse_key`, `muse_key_hint`, and `muse_model`.
- All AI requests use the user's decrypted BYOK Muse key via `lib/muse.ts`. No platform-wide OpenAI key is required or used.
- No hardcoded hex values or raw Tailwind color classes in components — use `@theme` tokens from `context/ui-tokens.md`.
- Always import `pdf-parse` from `pdf-parse/lib/pdf-parse.js` (version `1.1.1`) to avoid Next.js/Turbopack crashes.
- No PostHog, no LinkedIn code, no Browserbase/Stagehand.
- Company research always returns a complete 9-field dossier — if HTML fetching fails, Muse AI synthesizes from the job posting and candidate profile alone.
- Dashboard charts read directly from PostgreSQL (`jobs` and `agent_runs`).
