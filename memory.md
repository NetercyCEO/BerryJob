# Memory — BerryJob

## Current State

- **Rebranded NikooJob → BerryJob** with warm berry `@theme` tokens (`#b8296a` / `#fce7f3` / `#faf7fa`), custom berry SVG logo, updated copy, prompts, MCP server name (`berryjob-mcp`), and scraper User-Agent.
- **1-Click Non-Technical Muse UX Complete**:
  - `MuseConnectorCard` uses a single **Connect to Muse** button that synchronously copies the setup prompt and opens `https://muse.ai/` in a new tab, then reveals a calm 2-step guide. Technical MCP URL, tool list, and revoke controls are tucked into a collapsed `<details>` (`Advanced setup details`). `listGrants()` errors fail silently.
  - All Muse action buttons (`CopyMusePromptButton`, `ResumeSection`, `SearchControls`, `CompanyResearch`, `TailorResumeCard`) copy the prompt and open `https://muse.ai/` in one click with friendly labels (`Auto-fill Profile with Muse`, `Search with Muse`, `Research with Muse`, `Tailor with Muse`).
  - `LoginCard`, `OAuthConsentCard`, `Hero`, and `Features` scrubbed of developer/BYOK jargon (`OAuth 2.1`, `MCP`, `Supabase`, `BYOK Muse AI key`).
- **Live Production**: `https://berryjob.vercel.app` (linked to private GitHub repo `https://github.com/NetercyCEO/BerryJob`, auto-deploys on push to `main`).
- **Backend & Auth**: Live Supabase project `flzgmwbzsmqtedivrryj` (`eu-west-1`) with 6 migrations applied, RLS enabled, private `resumes` bucket, zero security advisor issues, Supabase Email Auth (Password + Sign up + Magic Link), and Supabase OAuth 2.1 Server Consent (`/oauth/consent`) + RFC 9728 metadata discovery (`/.well-known/oauth-protected-resource`).
- **AI Connector**: Official Streamable HTTP Remote MCP Server (`/api/mcp`) with 9 tools for `https://muse.ai/`. Zero LLM API keys anywhere.

## Next Session

- Confirm Supabase OAuth Server toggle **Allow Dynamic OAuth Apps** is ON and Site URL / Redirect URL point to `https://berryjob.vercel.app`.
- Walk through end-to-end BerryJob + Muse chat testing on `https://berryjob.vercel.app`.
