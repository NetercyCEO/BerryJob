# Library Docs

Project-specific usage rules for third-party libraries in NikooJob.

---

## InsForge (`@insforge/sdk` v1.3.1)

- Browser client (`lib/insforge-client.ts`): `createBrowserClient({ refreshUrl: "/api/auth/refresh" })`.
- Server client (`lib/insforge-server.ts`): `createServerClient({ cookies: await cookies() })`.
- Database queries use `insforge.database.from("table")...` and **must** always filter by `user_id` (or `id` on `profiles`).
- Storage bucket `resumes` is private:
  - Base resume path: `{user_id}/resume.pdf`
  - Tailored resume path: `{user_id}/{job_id}-tailored.pdf`
  - Because the SDK has no `upsert` option, remove the existing file first, then upload fresh.
  - Serve PDFs through authenticated `GET /api/resume/download`.
- OAuth uses Google provider only via PKCE (`/api/auth/oauth/google` -> `/callback`).

## Muse AI (BYOK via OpenAI-compatible SDK)

- Users supply their own Meta/Muse API key in `/profile`.
- Encrypted at rest with AES-256-GCM (`lib/crypto.ts`) using `APP_ENCRYPTION_KEY`.
- Instantiated server-side via `lib/muse.ts`:
  - `baseURL`: `process.env.MUSE_API_BASE_URL ?? "https://api.meta.ai/v1"`
  - Default model: `muse-spark` (configurable per user via `profiles.muse_model`).
- Use `response_format: { type: "json_object" }` and validate outputs with `zod` for structured tasks (extraction, batch scoring, company dossier, tailoring).
- Always handle missing BYOK key gracefully with a clear message telling the user to add their key on `/profile`.

## Adzuna API (Netherlands Only)

- Endpoint: `https://api.adzuna.com/v1/api/jobs/nl/search/1`
- Always target country `nl` (Netherlands).
- Do **not** restrict to `category=it-jobs` so all sectors/MBO fields work.
- Append Dutch/English internship keywords (e.g., `stage`, `internship`) when `internshipOnly` is enabled.
- Append `MBO` context when `mboOnly` is enabled, and let Muse AI classify `is_internship`, `accepts_mbo` (`"yes" | "no" | "unknown"`), and `mbo_notes` from each listing's title and description.
- Always omit `where` if location is empty.
- Display *"Jobs by Adzuna"* attribution on job listings.

## Company Research (`fetch` + `cheerio` + Muse AI)

- Server-side `fetch()` follows redirects from `external_apply_url` / `source_url` to derive the employer's root domain (skipping known job boards like `adzuna.nl`, `greenhouse.io`, `lever.co`, `workdayjobs.com`).
- Fetches the homepage + up to 3 internal links (`about`, `over-ons`, `blog`, `engineering`, `product`, `careers`, `werken-bij`).
- `cheerio` strips `script`, `style`, `noscript`, `svg`, nav/footer boilerplate and extracts concise plain text.
- Muse AI synthesizes the 9-field `CompanyResearchDossier`. Always fall back to job posting + profile synthesis if fetching fails.

## `pdf-parse@1.1.1`

- Keep pinned at `1.1.1` (v2 breaks Next.js/Turbopack).
- Always import directly from `pdf-parse/lib/pdf-parse.js` to bypass `index.js` debug code.
- `next.config.ts` includes `serverExternalPackages: ["pdf-parse"]`.

## `@react-pdf/renderer`

- Server-side only, rendered with `renderToBuffer()`.
- Wrap the Node `Buffer` in a `Blob` before uploading to InsForge Storage.
