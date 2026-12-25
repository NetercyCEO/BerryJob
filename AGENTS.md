---
description: Agentic engineering rules for NikooJob
globs: *
alwaysApply: true
---

# Next.js 16 Note

This project uses Next.js 16 (App Router, React 19, `proxy.ts`), Tailwind CSS v4 (`@theme`), `@supabase/supabase-js`, and `@supabase/ssr`. Verify APIs against `context/library-docs.md` and `node_modules/` types before writing code.

## Read Before Anything Else

Read in this exact order before any implementation:

1. `context/project-overview.md`
2. `context/architecture.md`
3. `context/ui-tokens.md`
4. `context/ui-rules.md`
5. `context/ui-registry.md`
6. `context/code-standards.md`
7. `context/library-docs.md`
8. `context/build-plan.md`
9. `context/progress-tracker.md`

## Rules That Never Change

- Never use hardcoded hex values or raw Tailwind color classes (`bg-purple-500`, `text-gray-600`). Use `@theme` tokens from `context/ui-tokens.md`.
- Update `context/progress-tracker.md` and `context/ui-registry.md` after every completed feature.
- Never reintroduce PostHog, LinkedIn integrations, Browserbase/Stagehand, Muse MCP, or platform-wide OpenAI keys.
- BerryJob uses server-side Google Gemini Flash-Lite (`@google/genai`, default `gemini-3.5-flash-lite`, configurable via `GEMINI_MODEL`) powered by a single `GEMINI_API_KEY` env var — zero copy-pasting or external chat connectors for end users.
- Always scope Supabase database queries to the authenticated user's ID (backed by RLS).
- Always import `pdf-parse` from `pdf-parse/lib/pdf-parse.js` (pinned at `1.1.1`).
- If the same issue persists after one corrective attempt, stop and run `/recover`.

## Available Workflow Skills (`.agents/skills/`)

- `/architect` — Think through trade-offs and write a design spec before complex features.
- `/imprint` — Capture new UI component patterns into `context/ui-registry.md`.
- `/review` — Audit code against `context/code-standards.md`, security invariants, and scope.
- `/recover` — Diagnose root cause when a fix fails once instead of guessing.
- `/remember` — Save or restore session state in `memory.md`.
