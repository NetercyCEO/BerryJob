"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { HapticBox, IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { Logo } from "@/components/layout/Logo";
import { PwaInstallButton } from "@/components/layout/PwaInstallButton";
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
  const router = useRouter();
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
      <header className="glass-nav sticky top-0 z-40 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1.5 md:flex"
          >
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
                    "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-light text-accent"
                      : "text-text-dark hover:bg-surface-secondary hover:text-text-primary",
                  ].join(" ")}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <PwaInstallButton />

            <HapticBox overlayClassName="rounded-full" onTap={toggleSound}>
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
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary sm:px-3.5 sm:text-sm"
                >
                  <LogOut className="h-3.5 w-3.5 text-text-secondary" />
                  <span className="hidden sm:inline">Sign out</span>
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
                  className="landing-button-primary min-h-9 px-4 py-2 text-xs sm:text-sm"
                >
                  Start for free
                </Link>
              </HapticBox>
            )}
          </div>
        </div>

        {showUsageBar && <GeminiUsageBar />}
      </header>

      {isAuthenticated && (
        <nav
          aria-label="Mobile navigation"
          className="glass-nav fixed inset-x-0 bottom-0 z-40 border-t border-border pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <div className="grid grid-cols-4 px-2 py-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/find-jobs"
                  ? pathname.startsWith("/find-jobs")
                  : pathname === item.href;

              return (
                <div key={item.href} className="relative">
                  <Link
                    href={item.href}
                    className={[
                      "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors",
                      isActive ? "text-accent" : "text-text-secondary",
                    ].join(" ")}
                  >
                    <span
                      className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                        isActive ? "bg-accent-light" : ""
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span>{item.label}</span>
                  </Link>
                  <IOSHapticOverlay
                    className="rounded-xl"
                    stopPropagation
                    onTap={() => {
                      triggerNavFeedback();
                      router.push(item.href);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
