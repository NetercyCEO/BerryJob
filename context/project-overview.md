# Project Overview

## About NikooJob

NikooJob is a full-stack AI-powered job and internship hunting assistant tailored for the **Netherlands** market (including explicit **MBO / HBO / WO** education tracking and MBO-eligible internship discovery).

The user sets up their profile once, uploads their resume, and connects their own **Muse AI API key (BYOK)**. Using **Adzuna NL**, NikooJob discovers relevant Netherlands roles and internships (`stage`), synced directly to the job titles from the candidate's resume. **Muse AI** scores each role against the user's profile and evaluates whether internships accept MBO students. For promising roles, a server-side company research agent fetches public company pages (`fetch` + `cheerio`) and synthesizes a structured 9-field dossier. From the job details page, the user can also generate a **per-job tailored resume PDF and cover letter**, and track every application on a **Kanban Tracker** (`Saved`, `Applied`, `Interview`, `Offer`, `Rejected`).

---

## The Problem It Solves

Job and internship hunting in the Netherlands—especially for MBO students trying to filter which internships actually accept MBO applicants—is repetitive and time-consuming. NikooJob removes the manual sorting, company research, and per-application resume rewriting so the user focuses only on high-fit opportunities.

---

## Pages

```
/                  -> Homepage
/login             -> Auth page (Google OAuth via InsForge)
/dashboard         -> Overview stats, recent activity, DB-driven analytics charts
/find-jobs         -> Netherlands search controls (resume-synced title, Internship & MBO toggles) + jobs table
/find-jobs/[id]    -> Job details, AI match breakdown, company research dossier, tailored resume & cover letter
/tracker           -> Application Tracker Kanban (Saved, Applied, Interview, Offer, Rejected)
/profile           -> Profile form, NL/MBO education track, Muse AI BYOK key, resume upload/extract/generate
```

---

## Navigation

Top navbar. Clean and minimal. No sidebar. Four navigation items:

```
Dashboard    Find Jobs    Tracker    Profile
```

---

## Core User Flow

1. **Homepage (`/`)**: Hero with dashboard preview, How It Works, Features, Testimonial, CTA, Footer. Signed-in users route to `/dashboard`; signed-out users route to `/login`.
2. **Auth (`/login`, `/callback`)**: Google OAuth via InsForge (PKCE). First-time/incomplete profiles redirect to `/profile`; complete profiles redirect to `/dashboard`.
3. **Profile & Muse AI BYOK (`/profile`)**:
   - Completion banner with SVG ring and missing-field badges (9 required fields).
   - **Muse AI API Key card**: User enters their own Meta/Muse API key (`muse_model` default: `muse-spark`), stored AES-256-GCM encrypted in Postgres. Only a masked hint is returned to the browser.
   - **Resume section**: Drag-and-drop PDF upload (<= 2 MB), **Extract Profile** via Muse AI (`pdf-parse@1.1.1`), and **Generate Base Resume PDF** via Muse AI + `@react-pdf/renderer`.
   - **Profile form**: Personal Info, Professional Info (skills/industries), Education Track (`MBO` / `HBO` / `WO` / `Other`), Seeking Internship toggle, Work Experience (up to 3 roles), Education, Job Preferences.
4. **Find Jobs (`/find-jobs`)**:
   - Netherlands-only (`nl`) Adzuna search (not restricted to `it-jobs`).
   - Job title auto-syncs from the candidate's resume / profile (`job_titles_seeking` or `current_title`), editable before running.
   - Toggles: **Internship / Stage only** and **Accepts MBO students only**.
   - Single Muse AI batch scoring call computes `match_score` (0–100), `match_reason`, `matched_skills`, `missing_skills`, `is_internship`, `accepts_mbo` (`yes` | `no` | `unknown`), and `mbo_notes`.
   - Server-side filtered, sorted, paginated table (20 per page) with *"Jobs by Adzuna"* attribution.
5. **Job Details, Research & Tailoring (`/find-jobs/[id]`)**:
   - Job info cards, AI match reasoning, matched/missing skill badges, MBO eligibility badge & notes, job description.
   - **Company Research Agent**: Server-side `fetch()` redirect resolution + `cheerio` HTML-to-text extraction (homepage + up to 3 internal pages: `about`, `blog`, `engineering`, `product`) + Muse AI 9-field dossier synthesis (with graceful fallback if pages cannot be fetched).
   - **Per-Job Tailoring**: Generate tailored resume PDF (stored at `{user_id}/{job_id}-tailored.pdf`) + cover letter with Muse AI, recalculate tailored match score, and download/copy.
   - Move job to Application Tracker statuses directly from the job page.
6. **Dashboard (`/dashboard`) & Tracker (`/tracker`)**:
   - Dashboard shows 4 KPI cards, Recent Activity feed, and 3 Recharts charts computed directly from Postgres (`jobs` + `agent_runs`).
   - Application Tracker Kanban organizes jobs across `Saved`, `Applied`, `Interview`, `Offer`, and `Rejected` columns with status updates and notes.

---

## Features In Scope

- Homepage (`/`) with token-driven product previews
- Google OAuth via InsForge + `proxy.ts` route protection
- InsForge Postgres schema with user-scoped RLS + private `resumes` bucket
- Profile form with NL education track (`MBO` / `HBO` / `WO` / `Other`) and internship preference
- Muse AI BYOK API key management (AES-256-GCM encrypted at rest)
- Resume PDF upload, Muse AI profile extraction, and Muse AI base resume PDF generation
- Adzuna Netherlands (`nl`) job & internship discovery (not restricted to IT jobs)
- Resume-synced job title input + Internship / MBO filter toggles
- Muse AI batch job match scoring + MBO eligibility classification
- Server-side Company Research Agent (`fetch` + `cheerio` + Muse AI 9-field dossier)
- Per-job tailored resume PDF & cover letter generation via Muse AI
- Dashboard KPI cards, recent activity feed, and 3 DB-driven Recharts visualizations
- Application Tracker Kanban (`/tracker`) with status updates and notes

---

## Features Out of Scope

- PostHog or third-party analytics tracking
- LinkedIn integration, scraping, OAuth, or account connection
- OpenAI / ChatGPT platform keys (Muse AI BYOK only)
- Browserbase / Stagehand headless browser sessions
- Automated form-filling / auto-apply bots
- Non-Netherlands job boards
- Email / push notifications
- Payment / subscription billing
- Team or multi-user workspaces
