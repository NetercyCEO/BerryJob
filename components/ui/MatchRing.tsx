"use client";

import { useEffect, useState } from "react";

const ANIMATION_DURATION_MS = 600;

export function MatchRing({
  score,
  size = 36,
  strokeWidth = 3,
  animate = false,
  className = "",
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  animate?: boolean;
  className?: string;
}) {
  const clamped = Math.max(
    0,
    Math.min(100, Math.round(Number.isFinite(score) ? score : 0)),
  );

  const [animatedScore, setAnimatedScore] = useState<number>(() =>
    animate ? 0 : clamped,
  );

  useEffect(() => {
    if (!animate) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;

    if (prefersReducedMotion) {
      rafId = window.requestAnimationFrame(() => {
        setAnimatedScore(clamped);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / ANIMATION_DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(clamped * eased);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [animate, clamped]);

  const currentScore = animate ? animatedScore : clamped;
  const displayNumber = Math.round(currentScore);
  const radius = Math.max(1, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (currentScore / 100) * circumference;
  const showPercent = size >= 44;
  const textSizeClass = size >= 48 ? "text-xs" : "text-[11px]";

  return (
    <div
      role="img"
      aria-label={`Match score ${clamped}%`}
      style={{ width: size, height: size }}
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`.trim()}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border-light)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeOpacity={currentScore > 0 ? 1 : 0}
        />
      </svg>
      <span
        className={`pointer-events-none absolute inset-0 flex items-center justify-center font-semibold leading-none tracking-tight tabular-nums text-text-primary ${textSizeClass}`}
      >
        {showPercent ? `${displayNumber}%` : displayNumber}
      </span>
    </div>
  );
}
