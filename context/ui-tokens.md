# UI Tokens

Design tokens for BerryJob (warm porcelain-cream light mode + FlowGen-inspired matte charcoal gray dark mode, both paired with velvet berry accents). All colors, typography, spacing, and radii are defined in `app/globals.css` using Tailwind CSS v4 `@theme` and `html.dark` overrides. Never hardcode hex values or raw Tailwind color classes (`bg-purple-500`, `text-gray-600`) in components.

---

## Complete `@theme` Definition

```css
@theme {
  /* Fonts */
  --font-sans: var(--font-sans), "Plus Jakarta Sans", system-ui, sans-serif;
  --font-display: var(--font-display), "Cormorant Garamond", Georgia, serif;

  /* Page and surface backgrounds — warm porcelain cream */
  --color-background: #faf6f3;
  --color-surface: #ffffff;
  --color-surface-secondary: #fdf9f7;
  --color-surface-tertiary: #f4ece8;
  --color-surface-muted: #f7efe9;

  /* Borders */
  --color-border: #e5d8d0;
  --color-border-light: #f1e8e3;
  --color-border-muted: #dfd2cb;

  /* Text — warm espresso cocoa (WCAG AA compliant) */
  --color-text-primary: #1f1716;
  --color-text-secondary: #6d5f5b;
  --color-text-muted: #7f716c;
  --color-text-dark: #3b2f2c;
  --color-text-darker: #2d2320;
  --color-text-darkest: #1a1211;
  --color-text-black: #140e0d;
  --color-text-slate: #261c1a;
  --color-text-slate-medium: #6d5f5b;
  --color-chart-axis: #7f716c;

  /* Primary accent — velvet berry */
  --color-accent: #b8295e;
  --color-accent-dark: #8c1b46;
  --color-accent-light: #fbe7ef;
  --color-accent-muted: #fdf3f7;
  --color-accent-foreground: #ffffff;

  /* Success — green */
  --color-success: #10b981;
  --color-success-alt: #00bc7d;
  --color-success-dark: #007a55;
  --color-success-darker: #009966;
  --color-success-light: #d0fae5;
  --color-success-lightest: #ecfdf5;
  --color-success-foreground: #007a55;

  /* Info — blue */
  --color-info: #61a8ff;
  --color-info-dark: #155dfc;
  --color-info-medium: #2b7fff;
  --color-info-light: #dbeafe;
  --color-info-lightest: #eff6ff;
  --color-info-foreground: #155dfc;
  --color-info-muted: #94a2c5;

  /* Warning — orange */
  --color-warning: #ff8904;
  --color-warning-foreground: #ffffff;

  /* Error — red */
  --color-error: #ef4444;
  --color-error-foreground: #ffffff;

  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  /* Shadows & Motion */
  --shadow-card: 0px 1px 3px rgba(31, 23, 22, 0.05), 0px 4px 16px -6px rgba(31, 23, 22, 0.06);
  --ease-premium: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-glide: cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Dark Mode Overrides (`html.dark`)

- Matte charcoal backgrounds (`#212121`, `#2a2a2a`, `#252525`, `#303030`, `#181818`), luminous berry accent (`#e0457b`), WCAG AA muted text (`--color-text-muted: #949494`, `--color-chart-axis: #9e9e9e`), and 1px top depth hairline (`--color-hairline: rgba(255, 255, 255, 0.06)`) applied as `inset 0 1px 0 var(--color-hairline)` on `.shadow-card`.
- Global utilities: `.page-title` (Cormorant Garamond `clamp(1.875rem, 3.2vw, 2.5rem)`), `.card-lift` (subtle `-2px` hover lift), `.skeleton-shimmer` (reduced-motion safe moving shimmer), `.glass-nav`, `.glass-dock`, and global `focus-visible` 2px berry outline ring.

---

## Semantic Token Mapping

| Element | Classes |
| :--- | :--- |
| Page background | `bg-background` |
| Card surface | `bg-surface border border-border rounded-2xl shadow-card` |
| Secondary panel | `bg-surface-secondary border border-border rounded-xl` |
| Primary heading | `text-text-primary` |
| Secondary copy / labels | `text-text-secondary` |
| Muted / timestamps | `text-text-muted` |
| Primary button | `bg-accent text-accent-foreground rounded-lg hover:opacity-90` |
| Secondary button | `bg-surface border border-border text-text-primary rounded-lg hover:bg-surface-secondary` |
| Match score >= 80 | `bg-success` / `text-success` |
| Match score 60–79 | `bg-info` / `text-info-medium` |
| Match score < 60 | `bg-warning` / `text-warning` |
| MBO Accepted badge | `bg-success-lightest text-success-foreground` |
| MBO Unknown badge | `bg-surface-secondary text-text-secondary` |
| MBO Not Accepted badge | `bg-accent-muted text-accent` |
| Internship badge | `bg-info-lightest text-info-foreground` |
| Tailored badge | `bg-accent-light text-accent` |
