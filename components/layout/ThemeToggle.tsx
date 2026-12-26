"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import { triggerNavFeedback } from "@/lib/feedback";
import { getTheme, subscribeTheme, toggleTheme } from "@/lib/theme";

type Props = {
  className?: string;
};

export function ThemeToggle({ className = "" }: Props) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getTheme,
    () => "light" as const,
  );
  const isDark = theme === "dark";

  function handleToggle() {
    toggleTheme();
    triggerNavFeedback();
  }

  return (
    <HapticBox overlayClassName="rounded-full" onTap={handleToggle}>
      <button
        type="button"
        data-feedback="custom"
        onClick={handleToggle}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={isDark}
        title={isDark ? "Light mode" : "Dark mode"}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors duration-300 hover:bg-surface-secondary hover:text-text-primary ${className}`}
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-accent" />
        ) : (
          <Moon className="h-4 w-4 text-accent" />
        )}
      </button>
    </HapticBox>
  );
}
