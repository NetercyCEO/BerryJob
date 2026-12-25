# Memory — NikooJob

## Current State

- **Full Clean Baseline (Phases 1–5, 17/17 Features) Complete.**
  - **Backend**: Live Supabase project `flzgmwbzsmqtedivrryj` (`eu-west-1`) with 6 migrations applied, RLS enabled, private `resumes` bucket, and zero security advisor issues.
  - **Auth**: Google OAuth via Supabase + Supabase OAuth 2.1 Server Consent (`/oauth/consent`) + RFC 9728 metadata discovery (`/.well-known/oauth-protected-resource`).
  - **AI Connector**: Official Streamable HTTP Remote MCP Server (`/api/mcp`) with 9 tools for `https://muse.ai/`. Zero LLM API keys anywhere.
  - **Pages**: `/`, `/login`, `/callback`, `/oauth/consent`, `/dashboard`, `/find-jobs`, `/find-jobs/[id]`, `/tracker`, `/profile`.
  - **APIs**: `/api/mcp`, `/api/jobs`, `/api/agent/find`, `/api/resume/download`, `/api/resume/generate`, `/api/resume/tailor`, `/api/auth/logout`, `/api/auth/oauth/[provider]`.

## Next Session

- Customization phase: UI redesign, additional features, deploy to HTTPS (Vercel) so `https://muse.ai/` can connect to `/api/mcp`, and configure Adzuna NL + Google OAuth + Supabase OAuth 2.1 Server toggles.
