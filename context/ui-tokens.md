# UI Tokens

Design tokens for BerryJob (clean light SaaS with warm berry accents). All colors, typography, spacing, and radii are defined in `app/globals.css` using Tailwind CSS v4 `@theme`. Never hardcode hex values or raw Tailwind color classes (`bg-purple-500`, `text-gray-600`) in components.

---

## Complete `@theme` Definition

```css
@theme {
  /* Font */
  --font-sans: "Inter", sans-serif;

  /* Page and surface backgrounds — soft berry tint */
  --color-background: #faf7fa;
  --color-surface: #ffffff;
  --color-surface-secondary: #fcf9fc;
  --color-surface-tertiary: #f5eff5;
  --color-surface-muted: #f7f0f6;

  /* Borders */
  --color-border: #ece3ec;
  --color-border-light: #efe8ef;
  --color-border-muted: #e2d6e2;

  /* Text */
  --color-text-primary: #101828;
  --color-text-secondary: #6a7282;
  --color-text-muted: #99a1af;
  --color-text-dark: #364153;
  --color-text-darker: #36394a;
  --color-text-darkest: #111827;
  --color-text-black: #131316;
  --color-text-slate: #272835;
  --color-text-slate-medium: #666d80;
  --color-chart-axis: #9ca3af;

  /* Primary accent — berry */
  --color-accent: #b8296a;
  --color-accent-dark: #8f1d53;
  --color-accent-light: #fce7f3;
  --color-accent-muted: #fdf2f8;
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
}
```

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
