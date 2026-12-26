# UI Tokens

Design tokens for BerryJob (clean light SaaS with serene blue accents, keeping the red berry brand mark). All colors, typography, spacing, and radii are defined in `app/globals.css` using Tailwind CSS v4 `@theme`. Never hardcode hex values or raw Tailwind color classes (`bg-purple-500`, `text-gray-600`) in components.

---

## Complete `@theme` Definition

```css
@theme {
  /* Fonts */
  --font-sans: var(--font-sans), "Plus Jakarta Sans", system-ui, sans-serif;
  --font-display: var(--font-display), "Cormorant Garamond", Georgia, serif;

  /* Page and surface backgrounds — airy porcelain blue */
  --color-background: #f6f9fd;
  --color-surface: #ffffff;
  --color-surface-secondary: #f9fbfe;
  --color-surface-tertiary: #edf3fb;
  --color-surface-muted: #f1f5fb;

  /* Borders */
  --color-border: #dde6f2;
  --color-border-light: #e8eef7;
  --color-border-muted: #ced9ea;

  /* Text — cool slate ink */
  --color-text-primary: #141c2b;
  --color-text-secondary: #53627a;
  --color-text-muted: #7e8da6;
  --color-text-dark: #25324a;
  --color-text-darker: #1c2638;
  --color-text-darkest: #0f172a;
  --color-text-black: #0b1120;
  --color-text-slate: #1e293b;
  --color-text-slate-medium: #53627a;
  --color-chart-axis: #7e8da6;

  /* Primary accent — serene sapphire blue */
  --color-accent: #2f66d0;
  --color-accent-dark: #1e4ca8;
  --color-accent-light: #e0ecff;
  --color-accent-muted: #f0f6ff;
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
