---
name: review
description: Audit implemented features against code standards, security invariants, and UI rules before moving to the next phase.
---

# /review

Run before completing a feature or phase:

1. Check all changed files against `context/code-standards.md` (TypeScript strict, no `any`, Server/Client boundaries, `@/` aliases).
2. Confirm no hardcoded hex colors or raw Tailwind palette classes exist in components.
3. Confirm no secrets or `muse_api_key_encrypted` fields leak to Client Components.
4. Confirm all InsForge DB queries scope to `user.id`.
5. Run `npm run lint && npm run build` and verify zero errors/warnings.
