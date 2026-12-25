"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, UserCircle } from "lucide-react";

import { GeminiUsageBar } from "@/components/layout/GeminiUsageBar";
import { Logo } from "@/components/layout/Logo";

const navigationItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/tracker", label: "Tracker" },
  { href: "/profile", label: "Profile" },
];

type Props = {
  isAuthenticated?: boolean;
};

export function Navbar({ isAuthenticated = false }: Props) {
  const pathname = usePathname();
  const showUsageBar =
    isAuthenticated &&
    (pathname === "/profile" || pathname.startsWith("/find-jobs"));

  return (
    <header className="border-b border-border bg-surface">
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
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "text-accent"
                    : "text-text-dark hover:text-text-primary",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                href="/profile"
                aria-label="Profile settings"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
              >
                <UserCircle className="h-5 w-5" />
              </Link>
              <Link
                href="/api/auth/logout"
                prefetch={false}
                className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary"
              >
                <LogOut className="h-4 w-4 text-text-secondary" />
                <span>Sign out</span>
              </Link>
            </>
          ) : (
            <Link href="/login" className="landing-button-primary min-h-10 px-4 py-2">
              Start for free
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
