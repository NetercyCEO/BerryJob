"use client";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "berryjob_theme";
const THEME_EVENT = "berryjob:theme-changed";

function applyThemeAssets(theme: ThemeMode): void {
  if (typeof document === "undefined") return;

  const color = theme === "dark" ? "#242528" : "#faf6f3";

  // Keep cookie synced with active effective theme (system or user choice)
  document.cookie = `berryjob_theme=${theme}; Path=/; Max-Age=31536000; SameSite=Lax`;

  // Update all theme-color meta tags (browser chrome / PWA titlebar / iOS status bar)
  const themeMetas = document.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (themeMetas.length > 0) {
    themeMetas.forEach((meta) => {
      meta.content = color;
    });
  } else {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    document.head.appendChild(meta);
  }

  // Update favicons
  const iconLinks =
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
  if (iconLinks.length > 0) {
    iconLinks.forEach((link) => {
      link.type = "image/svg+xml";
      link.href = `/icons/favicon-${theme}`;
    });
  } else {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = `/icons/favicon-${theme}`;
    document.head.appendChild(link);
  }

  // Update Apple touch icons
  const appleLinks = document.querySelectorAll<HTMLLinkElement>(
    'link[rel="apple-touch-icon"]',
  );
  if (appleLinks.length > 0) {
    appleLinks.forEach((link) => {
      link.href = `/icons/apple-180-${theme}`;
    });
  } else {
    const link = document.createElement("link");
    link.rel = "apple-touch-icon";
    link.sizes = "180x180";
    link.href = `/icons/apple-180-${theme}`;
    document.head.appendChild(link);
  }

  // Update web app manifest link to match effective theme
  const manifestLink = document.querySelector<HTMLLinkElement>(
    'link[rel="manifest"]',
  );
  const manifestHref = `/manifest.webmanifest?theme=${theme}`;
  if (manifestLink) {
    if (manifestLink.getAttribute("href") !== manifestHref) {
      manifestLink.href = manifestHref;
    }
  } else {
    const link = document.createElement("link");
    link.rel = "manifest";
    link.href = manifestHref;
    document.head.appendChild(link);
  }
}

export function getTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  if (document.documentElement.classList.contains("dark")) {
    return "dark";
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // Ignore storage errors
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

export function syncThemeAssets(): void {
  applyThemeAssets(getTheme());
}

export function setTheme(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = theme;
  applyThemeAssets(theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

export function subscribeTheme(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)");

  const resolveEffectiveTheme = (): ThemeMode => {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "dark" || stored === "light") return stored;
    } catch {
      // Ignore storage errors
    }
    return mq?.matches ? "dark" : "light";
  };

  const onMediaChange = (e: MediaQueryListEvent) => {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "dark" || stored === "light") return;
    } catch {
      // Ignore storage errors
    }
    const next: ThemeMode = e.matches ? "dark" : "light";
    document.documentElement.classList.toggle("dark", e.matches);
    document.documentElement.style.colorScheme = next;
    applyThemeAssets(next);
    onChange();
  };

  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_STORAGE_KEY) return;
    const next = resolveEffectiveTheme();
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.style.colorScheme = next;
    applyThemeAssets(next);
    onChange();
  };

  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  mq?.addEventListener?.("change", onMediaChange);

  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    mq?.removeEventListener?.("change", onMediaChange);
  };
}
