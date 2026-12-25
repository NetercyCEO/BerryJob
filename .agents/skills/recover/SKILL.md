---
name: recover
description: Stop guessing after one failed fix, isolate root cause, and restore a clean working state.
---

# /recover

Trigger immediately when a bug or build error persists after one corrective attempt:

1. Stop making speculative edits. Read the exact error message and failing stack trace.
2. Inspect the installed package types/docs in `node_modules/` and `context/library-docs.md`.
3. Check for common NikooJob pitfalls: Next.js 16 `proxy.ts` vs `middleware.ts`, `pdf-parse@1.1.1` direct `lib/pdf-parse.js` import, InsForge SDK v1.3.1 SSR APIs, `NEXT_REDIRECT` swallowed by `try/catch`.
4. Fix the root cause with the smallest possible change, then re-run `npm run lint && npm run build`.
