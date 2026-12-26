"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowUp,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Search,
  UserCircle,
  Volume2,
  VolumeX,
} from "lucide-react";

import { GeminiUsageBar } from "@/components/layout/GeminiUsageBar";
import { HapticBox, IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { Logo } from "@/components/layout/Logo";
import { PwaInstallButton } from "@/components/layout/PwaInstallButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import {
  isSoundEnabled,
  setSoundEnabled,
  subscribeSoundEnabled,
  triggerNavFeedback,
} from "@/lib/feedback";

const navigationItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/find-jobs", label: "Find Jobs", icon: Search },
  { href: "/tracker", label: "Tracker", icon: KanbanSquare },
  { href: "/profile", label: "Profile", icon: UserCircle },
];

type PillRect = { left: number; width: number };

type Props = {
  isAuthenticated?: boolean;
};

export function Navbar({ isAuthenticated = false }: Props) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const soundOn = useSyncExternalStore(
    subscribeSoundEnabled,
    () => isSoundEnabled(),
    () => true,
  );

  const navTrackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [itemRects, setItemRects] = useState<PillRect[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [lastHoverRect, setLastHoverRect] = useState<PillRect | null>(null);
  const [pendingNav, setPendingNav] = useState<{
    target: string;
    fromPath: string;
  } | null>(null);

  const effectivePathname =
    pendingNav && pendingNav.fromPath === pathname
      ? pendingNav.target
      : pathname;

  const activeIndex = navigationItems.findIndex((item) =>
    item.href === "/find-jobs"
      ? effectivePathname.startsWith("/find-jobs")
      : effectivePathname === item.href,
  );

  const measureNav = useCallback(() => {
    const track = navTrackRef.current;
    if (!track) return;
    const nextRects = navigationItems.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return { left: 0, width: 0 };
      return { left: el.offsetLeft, width: el.offsetWidth };
    });
    if (nextRects.some((r) => r.width > 0)) {
      setItemRects((prev) => {
        if (
          prev.length === nextRects.length &&
          prev.every(
            (r, i) =>
              r.left === nextRects[i].left && r.width === nextRects[i].width,
          )
        ) {
          return prev;
        }
        return nextRects;
      });
    }
  }, []);

  useLayoutEffect(() => {
    measureNav();
  }, [measureNav, pathname, isAuthenticated]);

  useEffect(() => {
    const track = navTrackRef.current;
    if (!track) return;

    const ro = new ResizeObserver(() => measureNav());
    ro.observe(track);

    let active = true;
    document.fonts?.ready
      .then(() => {
        if (active) measureNav();
      })
      .catch(() => {});

    window.addEventListener("resize", measureNav, { passive: true });
    return () => {
      active = false;
      ro.disconnect();
      window.removeEventListener("resize", measureNav);
    };
  }, [measureNav, isAuthenticated]);

  const activeRect = activeIndex >= 0 ? itemRects[activeIndex] : null;
  const hoverRect =
    hoveredIndex !== null && hoveredIndex !== activeIndex
      ? itemRects[hoveredIndex] ?? null
      : null;
  const displayHoverRect = hoverRect ?? lastHoverRect;

  const showUsageBar =
    isAuthenticated &&
    (pathname === "/profile" || pathname.startsWith("/find-jobs"));

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    if (next) {
      triggerNavFeedback();
    }
  }

  function handleHoverEnter(idx: number) {
    setHoveredIndex(idx);
    const rect = itemRects[idx];
    if (rect && rect.width > 0) {
      setLastHoverRect(rect);
    }
  }

  function handleScrollTop() {
    triggerNavFeedback();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <header className="glass-nav sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Logo />

          <div className="flex items-center gap-2">
            {showUsageBar && <GeminiUsageBar />}
            <PwaInstallButton />
            <ThemeToggle className="h-10 w-10" />

            <HapticBox overlayClassName="rounded-full" onTap={toggleSound}>
              <button
                type="button"
                data-feedback="custom"
                onClick={toggleSound}
                aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
                title={soundOn ? "Sound on" : "Sound off"}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors duration-300 hover:bg-surface-secondary hover:text-text-primary"
              >
                {soundOn ? (
                  <Volume2 className="h-[18px] w-[18px] text-accent" />
                ) : (
                  <VolumeX className="h-[18px] w-[18px] text-text-muted" />
                )}
              </button>
            </HapticBox>

            {isAuthenticated ? (
              <HapticBox
                overlayClassName="rounded-full"
                onTap={() => {
                  triggerNavFeedback();
                  window.location.assign("/api/auth/logout");
                }}
              >
                <Link
                  href="/api/auth/logout"
                  prefetch={false}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors duration-300 hover:bg-surface-secondary hover:text-text-primary"
                >
                  <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
              </HapticBox>
            ) : (
              <HapticBox
                overlayClassName="rounded-full"
                onTap={() => {
                  triggerNavFeedback();
                  router.push("/login");
                }}
              >
                <Link
                  href="/login"
                  className="landing-button-primary min-h-10 px-4 py-2 text-xs sm:text-sm"
                >
                  Start for free
                </Link>
              </HapticBox>
            )}
          </div>
        </div>
      </header>

      {isAuthenticated && (
        <>
          <nav
            aria-label="Main navigation"
            className="pointer-events-none fixed inset-x-0 bottom-6 z-40 hidden justify-center px-4 md:flex"
          >
            <div className="glass-dock pointer-events-auto relative inline-flex items-center gap-1 rounded-full border border-border/90 p-1.5 shadow-card">
              <HapticBox overlayClassName="rounded-full" onTap={handleScrollTop}>
                <button
                  type="button"
                  data-feedback="custom"
                  onClick={handleScrollTop}
                  aria-label="Scroll to top"
                  title="Back to top"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-accent transition-colors duration-300 hover:bg-accent-muted"
                >
                  <ArrowUp className="h-4 w-4 text-accent" aria-hidden="true" />
                </button>
              </HapticBox>

              <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />

              <div
                ref={navTrackRef}
                onMouseLeave={() => setHoveredIndex(null)}
                className="relative flex items-center gap-1"
              >
                {displayHoverRect && displayHoverRect.width > 0 && (
                  <span
                    aria-hidden="true"
                    className={[
                      "pointer-events-none absolute inset-y-0 left-0 rounded-full border border-accent/15 bg-accent-muted transition-[transform,width,opacity] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform backface-hidden",
                      hoverRect ? "opacity-100" : "opacity-0",
                    ].join(" ")}
                    style={{
                      width: `${displayHoverRect.width}px`,
                      transform: `translate3d(${displayHoverRect.left}px, 0, 0)`,
                    }}
                  />
                )}

                {activeRect && activeRect.width > 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 rounded-full border border-accent/20 bg-accent-light shadow-xs transition-[transform,width,opacity] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform backface-hidden"
                    style={{
                      width: `${activeRect.width}px`,
                      transform: `translate3d(${activeRect.left}px, 0, 0)`,
                    }}
                  />
                )}

                {navigationItems.map((item, idx) => {
                  const isActive = idx === activeIndex;

                  return (
                    <div
                      key={item.href}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      className="relative z-10 inline-flex"
                    >
                      <Link
                        href={item.href}
                        prefetch
                        aria-current={isActive ? "page" : undefined}
                        onClick={() =>
                          setPendingNav({
                            target: item.href,
                            fromPath: pathname,
                          })
                        }
                        onMouseEnter={() => handleHoverEnter(idx)}
                        onFocus={() => handleHoverEnter(idx)}
                        onBlur={() => setHoveredIndex(null)}
                        className={[
                          "relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive
                            ? "text-accent"
                            : "text-text-dark hover:text-text-primary",
                        ].join(" ")}
                      >
                        {item.label}
                      </Link>
                      <IOSHapticOverlay
                        className="z-20 rounded-full"
                        stopPropagation
                        onTap={() => {
                          triggerNavFeedback();
                          setPendingNav({
                            target: item.href,
                            fromPath: pathname,
                          });
                          router.push(item.href);
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </nav>

          <nav
            aria-label="Mobile navigation"
            className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(2.5rem+env(safe-area-inset-bottom))] md:hidden"
          >
            <div className="glass-dock pointer-events-auto relative mx-auto grid max-w-[300px] grid-cols-4 rounded-full border border-border/90 p-1.5">
              {activeIndex >= 0 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-1.5 left-1.5 rounded-full border border-accent/20 bg-accent-light transition-[transform,opacity] duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform backface-hidden"
                  style={{
                    width: "calc((100% - 0.75rem) / 4)",
                    transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
                  }}
                />
              )}

              {navigationItems.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;

                return (
                  <div key={item.href} className="relative z-10">
                    <Link
                      href={item.href}
                      prefetch
                      aria-label={item.label}
                      title={item.label}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() =>
                        setPendingNav({ target: item.href, fromPath: pathname })
                      }
                      className={[
                        "relative flex min-h-12 items-center justify-center rounded-full transition-colors duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isActive
                          ? "text-accent"
                          : "text-text-secondary hover:text-text-primary",
                      ].join(" ")}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <span
                        aria-hidden="true"
                        className={[
                          "pointer-events-none absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent transition-[opacity,transform] duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive ? "scale-100 opacity-100" : "scale-50 opacity-0",
                        ].join(" ")}
                      />
                    </Link>
                    <IOSHapticOverlay
                      className="z-20 rounded-full"
                      stopPropagation
                      onTap={() => {
                        triggerNavFeedback();
                        setPendingNav({ target: item.href, fromPath: pathname });
                        router.push(item.href);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </>
  );
}
