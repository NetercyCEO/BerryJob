# Build Plan

## Core Principle

UI built cleanly with mock data first, verified visually and via lint/build, then wired to real InsForge, Adzuna NL, and Muse AI logic step by step.

---

## Phase 1 — Foundation

- **01 Homepage (`/`)**: Navbar, Hero with dashboard preview mockup, HowItWorks, Features, SuccessStory, CTASection, Footer.
- **02 Auth (Google OAuth via InsForge)**: `/login` card (Google only), `/api/auth/oauth/[provider]`, `/callback` (PKCE), `/api/auth/logout`, `/api/auth/refresh`, `proxy.ts`.
- **03 Database Schema & Storage RLS**: 5 SQL migrations (`profiles`, `agent_runs`, `jobs`, `agent_logs`, `resumes` storage RLS) + core `lib/` helpers (`crypto.ts`, `muse.ts`, `auth.ts`, `insforge-*`).

## Phase 2 — Profile & Muse AI BYOK

- **04 Profile Page — Full UI**: Completion ring banner, **Muse AI API Key card** (key input, masked hint, model selector), Resume drop zone, Profile form (incl. `MBO` / `HBO` / `WO` / `Other` track & Seeking Internship toggle).
- **05 Profile & Muse Key Save Logic**: Server Actions `saveProfile`, `saveMuseKey`, `deleteMuseKey`, `uploadResume`.
- **06 AI Profile Extraction from Resume**: Muse AI parses uploaded PDF (`pdf-parse@1.1.1`) and auto-fills profile fields.
- **07 Base Resume PDF Generation**: Muse AI rewrites summary + bullets; `@react-pdf/renderer` renders A4 PDF uploaded to InsForge Storage.

## Phase 3 — Find Jobs (Netherlands + MBO Internships)

- **08 Find Jobs Page — Full UI**: Search controls with resume-synced job title, NL location input, **Internship / Stage only** & **Accepts MBO students only** toggles, filters, jobs table with MBO eligibility badges, pagination.
- **09 Adzuna NL Discovery & Muse AI Batch Scoring**: `POST /api/agent/find` queries `adzuna.com/v1/api/jobs/nl/search/1`, scores matches + MBO acceptance via Muse AI, persists to `jobs` and `agent_runs`.
- **10 Filter + Sort + Pagination**: `GET /api/jobs` server-side search, match filter, internship/MBO filters, sort, and 20/page pagination.

## Phase 4 — Job Details, Company Research & Per-Job Tailoring

- **11 Job Details Page — Full UI**: Job header, 4 info cards, match score breakdown, MBO eligibility callout, description, company research empty state, per-job tailoring card, tracker status selector.
- **12 Company Research Agent**: `agent/research.ts` (`fetch` + `cheerio` + Muse AI) and `POST /api/agent/research` generating and saving the 9-field dossier.
- **13 Per-Job Tailored Resume PDF & Cover Letter**: `POST /api/resume/tailor` tailors resume PDF (`{user_id}/{job_id}-tailored.pdf`) + cover letter + updated tailored match score using Muse AI.

## Phase 5 — Dashboard & Application Kanban Tracker

- **14 Dashboard Page — Full UI**: 4 KPI stat cards, Recent Activity feed, 3 Recharts charts.
- **15 Dashboard Real Data**: Wire KPI cards, Recent Activity, and all 3 charts directly to InsForge Postgres (`jobs` + `agent_runs`).
- **16 Application Tracker Kanban (`/tracker`) — Full UI**: 5 columns (`Saved`, `Applied`, `Interview`, `Offer`, `Rejected`) with rich job cards.
- **17 Application Tracker Real Data**: Wire `actions/jobs.ts` (`updateApplicationStatus`, `updateJobNotes`) to persist moves and notes across reloads.
