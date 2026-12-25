---
name: architect
description: Think before building a complex feature, checking trade-offs, invariants, and context docs before writing code.
---

# /architect

Use this skill before implementing any complex feature or schema change:

1. Read `context/project-overview.md`, `context/architecture.md`, and `context/library-docs.md`.
2. Confirm scope boundaries: what is in scope vs. explicitly out of scope (no PostHog, no LinkedIn, no Browserbase, BYOK Muse AI only).
3. List affected files, DB columns, API contracts (`{ success, data?, error? }`), and security rules (user-scoped RLS, no secret leaks).
4. Write a concise step-by-step plan and verify the edge cases before writing code.
