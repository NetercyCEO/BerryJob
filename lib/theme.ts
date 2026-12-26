"use client";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "berryjob_theme";
const THEME_EVENT = "berryjob:theme-changed";

function applyThemeColorMeta(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const color = theme === "dark" ? "#242528" : "#faf6f3";
  let meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]:not([media])',
  );
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = color;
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

export function setTheme(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const isDark = theme === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = theme;
  applyThemeColorMeta(theme);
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
    applyThemeColorMeta(next);
    onChange();
  };

  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  mq?.addEventListener?.("change", onMediaChange);

  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    mq?.removeEventListener?.("change", onMediaChange);
  };
}
