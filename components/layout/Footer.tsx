import Link from "next/link";

import { Logo } from "@/components/layout/Logo";

const footerLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/tracker", label: "Tracker" },
  { href: "/profile", label: "Profile" },
];

export function Footer() {
  return (
    <footer
      data-motion="calm"
      className="bg-surface px-4 pb-24 pt-10 sm:px-6 md:pb-10 lg:px-8"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-xs text-text-muted">
            Netherlands jobs &amp; MBO internships, neatly organized.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm font-medium text-text-secondary">
          {footerLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="transition-colors hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
