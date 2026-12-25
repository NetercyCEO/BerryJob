"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import {
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Search,
  UserCircle,
  Volume2,
  VolumeX,
} from "lucide-react";

import { GeminiUsageBar } from "@/components/layout/GeminiUsageBar";
import { IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { Logo } from "@/components/layout/Logo";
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

type Props = {
  isAuthenticated?: boolean;
};

export function Navbar({ isAuthenticated = false }: Props) {
  const pathname = usePathname();
  const soundOn = useSyncExternalStore(
    subscribeSoundEnabled,
    () => isSoundEnabled(),
    () => true,
  );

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

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md">
        {showUsageBar && <GeminiUsageBar />}
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-8 md:flex">
            {navigationItems.map((item) => {
              const isActive =
                item.href === "/find-jobs"
                  ? pathname.startsWith("/find-jobs")
                  : pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "relative py-1 text-sm font-medium transition-colors",
                    isActive
                      ? "text-accent"
                      : "text-text-dark hover:text-text-primary",
                  ].join(" ")}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-accent" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              data-feedback="custom"
              onClick={toggleSound}
              aria-label={soundOn ? "Mute sound effects" : "Enable sound effects"}
              title={soundOn ? "Sound on" : "Sound off"}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
            >
              {soundOn ? (
                <Volume2 className="h-4 w-4 text-accent" />
              ) : (
                <VolumeX className="h-4 w-4 text-text-muted" />
              )}
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  href="/profile"
                  aria-label="Profile settings"
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary sm:flex"
                >
                  <UserCircle className="h-4 w-4" />
                </Link>
                <Link
                  href="/api/auth/logout"
                  prefetch={false}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary sm:text-sm"
                >
                  <LogOut className="h-3.5 w-3.5 text-text-secondary" />
                  <span>Sign out</span>
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="landing-button-primary min-h-9 px-4 py-2 text-xs sm:text-sm"
              >
                Start for free
              </Link>
            )}
          </div>
        </div>
      </header>

      {isAuthenticated && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
          <div className="grid grid-cols-4">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/find-jobs"
                  ? pathname.startsWith("/find-jobs")
                  : pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "relative flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                    isActive ? "text-accent" : "text-text-secondary",
                  ].join(" ")}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                  <IOSHapticOverlay />
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
