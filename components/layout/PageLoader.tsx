"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { detectGraphicsProfile } from "@/lib/gpuProfile";
import { markLoaderReveal } from "@/lib/sceneReady";

const CocoaJar3D = dynamic(
  () => import("@/components/3d/CocoaJar3D").then((m) => m.CocoaJar3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto h-[220px] w-[260px] sm:h-[270px] sm:w-[320px]" />
    ),
  },
);

const LETTERS = ["B", "e", "r", "r", "y", "J", "o", "b"] as const;
const SESSION_KEY = "berryjob_account_loaded_v1";
const MIN_LOADER_MS = 3000;

function isAccountRoute(path: string): boolean {
  return (
    path === "/dashboard" ||
    path.startsWith("/dashboard/") ||
    path === "/find-jobs" ||
    path.startsWith("/find-jobs/") ||
    path === "/tracker" ||
    path.startsWith("/tracker/") ||
    path === "/profile" ||
    path.startsWith("/profile/")
  );
}

function isEntryRoute(path: string): boolean {
  return path === "/" || path === "/login";
}

/**
 * 3-second Nutella/Cocoa Jar 3D transition loader.
 * Plays ONLY when entering the account area (/dashboard, /find-jobs, /tracker, /profile)
 * from / or /login, or once per session on a direct initial load into an account route.
 * Never blocks /, /login, or navigation between account screens.
 */
export function PageLoader() {
  const pathname = usePathname() ?? "/";
  const prevPathRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const barWrapRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [runId, setRunId] = useState(0);
  const [visible, setVisible] = useState(false);

  // Trigger the loader only on landing/login -> account transitions (or 1x direct account entry)
  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = pathname;

    if (isEntryRoute(pathname)) {
      markLoaderReveal();
      return;
    }

    if (!isAccountRoute(pathname)) {
      markLoaderReveal();
      return;
    }

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    )?.matches;
    if (reducedMotion) {
      markLoaderReveal();
      return;
    }

    let shouldPlay = false;

    if (prevPath !== null && isEntryRoute(prevPath)) {
      // Transitioning from / or /login into the account area
      shouldPlay = true;
    } else if (prevPath === null) {
      // Direct initial load onto an account page — play once per session
      try {
        if (window.sessionStorage.getItem(SESSION_KEY) !== "1") {
          window.sessionStorage.setItem(SESSION_KEY, "1");
          shouldPlay = true;
        }
      } catch {
        shouldPlay = true;
      }
    }

    if (!shouldPlay) {
      markLoaderReveal();
      return;
    }

    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }

    const raf = window.requestAnimationFrame(() => {
      setVisible(true);
      setRunId((n) => n + 1);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  // Run the 3-second animation sequence whenever visible becomes true for a runId
  useEffect(() => {
    if (!visible || runId === 0) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const unlockScroll = () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };

    // Reset curtain & progress visuals for repeat entry transitions
    if (rootRef.current) {
      gsap.set(rootRef.current, { yPercent: 0 });
    }
    if (countRef.current) {
      countRef.current.textContent = "0";
    }
    if (barRef.current) {
      barRef.current.style.transform = "scaleX(0)";
    }

    let cancelled = false;
    let exited = false;
    let finished = false;
    let targetVal = 0;
    let currentVal = 0;
    let lastRenderedInt = 0;
    let currentScale = 0;
    let countRaf = 0;
    let mountRaf1 = 0;
    let mountRaf2 = 0;
    let barAnim: Animation | null = null;
    let curtainTween: gsap.core.Tween | null = null;
    const timers: number[] = [];
    const activeAnims = new Set<Animation>();

    let resolveEntrance: (() => void) | null = null;
    let entranceResolved = false;
    const entranceDone = new Promise<void>((resolve) => {
      resolveEntrance = resolve;
    });
    const finishEntrance = () => {
      if (entranceResolved) return;
      entranceResolved = true;
      resolveEntrance?.();
    };

    const stepCounter = () => {
      countRaf = 0;
      if (cancelled) return;
      currentVal += (targetVal - currentVal) * 0.24;
      if (Math.abs(targetVal - currentVal) < 0.35) {
        currentVal = targetVal;
      }
      const rounded = Math.round(currentVal);
      if (countRef.current && rounded !== lastRenderedInt) {
        lastRenderedInt = rounded;
        countRef.current.textContent = String(rounded);
      }
      if (currentVal < targetVal) {
        countRaf = window.requestAnimationFrame(stepCounter);
      }
    };

    const raise = (v: number) => {
      if (cancelled || v <= targetVal) return;
      targetVal = v;
      if (!countRaf) {
        countRaf = window.requestAnimationFrame(stepCounter);
      }

      const bar = barRef.current;
      if (bar && typeof bar.animate === "function") {
        const toScale = v / 100;
        const fromScale = currentScale;
        bar.style.transform = `scaleX(${fromScale})`;
        currentScale = toScale;
        barAnim?.cancel();
        barAnim = bar.animate(
          [
            { transform: `scaleX(${fromScale})` },
            { transform: `scaleX(${toScale})` },
          ],
          {
            duration: 320,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards",
          },
        );
        activeAnims.add(barAnim);
      }
    };

    mountRaf1 = window.requestAnimationFrame(() => {
      if (cancelled) return;
      mountRaf2 = window.requestAnimationFrame(() => {
        if (cancelled || exited) return;
        const letters = letterRefs.current.filter(
          Boolean,
        ) as HTMLSpanElement[];
        if (!letters.length || typeof letters[0].animate !== "function") {
          finishEntrance();
          return;
        }

        const entranceAnims = letters.map((el, idx) => {
          const anim = el.animate(
            [
              { transform: "translate3d(0, 62vh, 0)", opacity: 0 },
              {
                transform: "translate3d(0, 32vh, 0)",
                opacity: 1,
                offset: 0.3,
              },
              { transform: "translate3d(0, 0vh, 0)", opacity: 1 },
            ],
            {
              duration: 640,
              delay: idx * 42,
              easing: "cubic-bezier(0.16, 1, 0.3, 1)",
              fill: "forwards",
            },
          );
          activeAnims.add(anim);
          return anim;
        });

        Promise.all(entranceAnims.map((a) => a.finished))
          .then(() => {
            if (cancelled) return;
            letters.forEach((el, idx) => {
              el.style.transform = "translate3d(0, 0vh, 0)";
              el.style.opacity = "1";
              entranceAnims[idx]?.cancel();
            });
            finishEntrance();
          })
          .catch(() => finishEntrance());
      });
    });

    timers.push(window.setTimeout(finishEntrance, 1200));

    let safetyTimer = 0;

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      markLoaderReveal();
      unlockScroll();
      setVisible(false);
    };

    const triggerExit = () => {
      if (cancelled || exited) return;
      exited = true;
      finishEntrance();
      window.clearTimeout(safetyTimer);
      raise(100);

      const letters = letterRefs.current.filter(Boolean) as HTMLSpanElement[];
      if (!letters.length || typeof letters[0].animate !== "function") {
        finish();
        return;
      }

      const holdMs = 100;
      const stepMs = 38;
      letters.forEach((el, idx) => {
        el.getAnimations?.().forEach((a) => a.cancel());
        el.style.transform = "translate3d(0, 0vh, 0)";
        el.style.opacity = "1";
        const revIdx = LETTERS.length - 1 - idx;
        const exitAnim = el.animate(
          [
            { transform: "translate3d(0, 0vh, 0)", opacity: 1 },
            {
              transform: "translate3d(0, -45vh, 0)",
              opacity: 1,
              offset: 0.72,
            },
            { transform: "translate3d(0, -68vh, 0)", opacity: 0 },
          ],
          {
            duration: 500,
            delay: holdMs + revIdx * stepMs,
            easing: "cubic-bezier(0.7, 0, 0.84, 0)",
            fill: "forwards",
          },
        );
        activeAnims.add(exitAnim);
      });

      [footRef.current, barWrapRef.current].forEach((el) => {
        if (!el || typeof el.animate !== "function") return;
        const anim = el.animate(
          [
            { transform: "translate3d(0, 0, 0)", opacity: 1 },
            { transform: "translate3d(0, -6px, 0)", opacity: 0 },
          ],
          {
            duration: 280,
            delay: 140,
            easing: "cubic-bezier(0.4, 0, 1, 1)",
            fill: "forwards",
          },
        );
        activeAnims.add(anim);
      });

      const curtainDelay = holdMs + (LETTERS.length - 1) * stepMs + 360;
      const root = rootRef.current;
      if (root) {
        curtainTween = gsap.to(root, {
          yPercent: -100,
          duration: 0.56,
          delay: curtainDelay / 1000,
          ease: "power3.inOut",
          onStart: () => {
            timers.push(window.setTimeout(markLoaderReveal, 140));
          },
          onComplete: finish,
        });
        timers.push(window.setTimeout(finish, curtainDelay + 800));
      } else {
        finish();
      }
    };

    timers.push(window.setTimeout(() => raise(24), 350));
    timers.push(window.setTimeout(() => raise(48), 1050));
    timers.push(window.setTimeout(() => raise(74), 1850));
    timers.push(window.setTimeout(() => raise(94), 2650));

    const minDurationPromise = new Promise<void>((r) => {
      timers.push(window.setTimeout(r, MIN_LOADER_MS));
    });

    const fontsPromise = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((r) => {
        timers.push(window.setTimeout(r, 1200));
      }),
    ]).catch(() => {});

    const gpuPromise = detectGraphicsProfile().catch(() => {});

    Promise.all([
      fontsPromise,
      gpuPromise,
      entranceDone,
      minDurationPromise,
    ]).then(() => {
      if (!cancelled && !exited) triggerExit();
    });

    safetyTimer = window.setTimeout(triggerExit, 6500);
    timers.push(safetyTimer);

    return () => {
      cancelled = true;
      finishEntrance();
      curtainTween?.kill();
      if (countRaf) window.cancelAnimationFrame(countRaf);
      if (mountRaf1) window.cancelAnimationFrame(mountRaf1);
      if (mountRaf2) window.cancelAnimationFrame(mountRaf2);
      timers.forEach((id) => window.clearTimeout(id));
      activeAnims.forEach((a) => {
        try {
          a.cancel();
        } catch {
          // Ignore
        }
      });
      activeAnims.clear();
      unlockScroll();
    };
  }, [visible, runId]);

  if (!visible) return null;

  return (
    <div
      key={runId}
      ref={rootRef}
      aria-hidden="true"
      className="landing-hero-glow fixed inset-0 z-[100] grid select-none place-items-center overflow-hidden bg-background text-text-primary"
      style={{ willChange: "transform", contain: "layout style paint" }}
    >
      <div className="flex flex-col items-center justify-center gap-2 px-4">
        <CocoaJar3D
          immediate
          interactive={false}
          className="h-[220px] w-[260px] sm:h-[270px] sm:w-[320px]"
        />
        <div className="flex items-end">
          {LETTERS.map((ch, idx) => (
            <span key={idx} className="block px-[0.018em]">
              <span
                ref={(el) => {
                  letterRefs.current[idx] = el;
                }}
                className={`font-display block text-[clamp(42px,9vw,92px)] font-medium leading-none tracking-[-0.03em] ${
                  idx >= 5 ? "italic text-accent" : "text-text-darkest"
                }`}
                style={{
                  transform: "translate3d(0, 62vh, 0)",
                  opacity: 0,
                  willChange: "transform, opacity",
                  backfaceVisibility: "hidden",
                }}
              >
                {ch}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div
        ref={footRef}
        className="absolute inset-x-6 bottom-11 flex items-baseline justify-between sm:inset-x-10 sm:bottom-12"
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
          Netherlands Job Assistant
        </span>
        <span className="flex items-baseline">
          <span
            ref={countRef}
            className="font-display text-[clamp(28px,3vw,42px)] tabular-nums leading-none text-text-primary"
          >
            0
          </span>
          <span className="ml-0.5 font-display text-[clamp(15px,1.4vw,20px)] text-accent">
            %
          </span>
        </span>
      </div>

      <div
        ref={barWrapRef}
        className="absolute inset-x-6 bottom-6 h-px bg-border sm:inset-x-10 sm:bottom-7"
      >
        <i
          ref={barRef}
          className="block h-full w-full origin-left bg-accent"
          style={{ transform: "scaleX(0)", willChange: "transform" }}
        />
      </div>
    </div>
  );
}
