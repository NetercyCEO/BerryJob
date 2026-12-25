# Code Standards

Implementation conventions for NikooJob. Follow these on every session to prevent pattern drift.

---

## TypeScript

- Strict mode enabled (`"strict": true`).
- Never use `any` — use `unknown` and narrow types explicitly.
- All exported function parameters and return types are explicitly typed.
- Use `type` for object shapes and unions; `interface` for shared domain entities.
- Prefer `const`; use `let` only when reassignment is required.

## Next.js 16 Conventions

- App Router only. React 19.
- Route protection lives in root `proxy.ts` (never deprecated `middleware.ts`).
- Server Components by default. Add `"use client"` only when using state, effects, browser APIs, or event handlers.
- Data fetching happens in Server Components or API routes — never query InsForge directly from components.
- Server Actions live in `actions/` and always return `{ success: boolean; data?: T; error?: string }`.
- API Route Handlers live in `app/api/` and always return `{ success: boolean; data?: T; error?: string }` with explicit status codes.
- Always call `requireUser()` outside `try/catch` in Server Actions so Next.js `NEXT_REDIRECT` is never swallowed.

## Naming & Structure

- Folders: `kebab-case`
- Component files: `PascalCase.tsx` (named exports only)
- Utility / lib / action files: `camelCase.ts`
- One primary component per file.
- Always use `@/` import aliases.

## Security & Secrets

- Never expose `APP_ENCRYPTION_KEY`, `ADZUNA_APP_KEY`, or decrypted Muse API keys to Client Components.
- Always scope InsForge queries to the authenticated user ID (`user.id`).
- Return generic, human-readable error messages to clients; log technical context server-side with `[module/fn]` prefixes.

## Match Threshold

Define once in `lib/utils.ts`:

```ts
export const MATCH_THRESHOLD = 70;
```

Always import `MATCH_THRESHOLD` instead of hardcoding `70`.

## Approved Dependencies

- `@insforge/sdk` — InsForge Auth, Postgres, Storage
- `openai` — OpenAI-compatible SDK pointed at Meta Muse API (`https://api.meta.ai/v1`)
- `cheerio` — Server-side HTML parsing for company research
- `@react-pdf/renderer` — Server-side resume PDF generation
- `pdf-parse@1.1.1` — Server-side PDF text extraction (do NOT upgrade to v2)
- `recharts` — Dashboard analytics charts
- `lucide-react` — Icons
- `zod` — Runtime schema validation
- `tailwindcss` — Styling (v4)
