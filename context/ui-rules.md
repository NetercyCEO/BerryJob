# UI Rules

Visual layout rules for every page in NikooJob. Follow these alongside `context/ui-tokens.md` and `context/ui-registry.md`.

---

## Layout

- Full-width layout with centered `max-w-[1440px]` container (`px-4 sm:px-6 lg:px-8`).
- Top navbar only (`h-16 bg-surface border-b border-border`). No sidebar.
- Job Details page uses a focused narrow reading column (`max-w-[820px]`).
- Application Tracker Kanban uses horizontal scrollable columns on smaller viewports and a 5-column grid on wide screens.

## Cards

- White surface (`bg-surface`), `border border-border`, `rounded-2xl`, `p-6`, `shadow-card`.
- Nested panels inside cards use `bg-surface-secondary`, `border border-border`, `rounded-xl`, `p-4`.
- No gradients on standard app cards (gradients are reserved for landing hero/CTA glow and logo mark).

## Typography

- Font family: `Inter` via `next/font/google` (`--font-sans`).
- Section headings: `text-base font-semibold leading-6 text-text-primary`.
- Form labels: `text-xs font-medium uppercase tracking-wide text-text-secondary`.
- Body text: `text-sm text-text-primary` or `text-text-secondary`.
- Dashboard stat numbers: `text-3xl font-semibold leading-9 text-text-primary`.

## Badges & Score Bars

- Pill shape (`rounded-full px-2.5 py-0.5 text-xs font-medium`) for match, source, internship, MBO eligibility, and tailored badges.
- Trend badges on dashboard stat cards use `rounded-sm bg-success-lightest px-2 py-0.5 text-xs font-medium text-success-darker`.
- Match score progress bar: `h-1 w-24 rounded-full bg-border-light` track with token-driven fill color.

## Empty States

Every list, table, chart, dossier section, and Kanban column must have a calm empty state with short `text-text-muted` copy and a clear next action when appropriate.

## Do Nots

- Never use Tailwind built-in color classes (`bg-purple-500`, `text-gray-600`, `border-gray-200`).
- Never hardcode hex values inside components.
- Never show raw API error stacks or encrypted secrets in the UI.
- Never stack more than 2 levels of rounded cards inside each other.
- Never add PostHog scripts or LinkedIn connect buttons.
