"use client";

import Link from "next/link";

import { triggerLogoFeedback } from "@/lib/feedback";

type Props = {
  href?: string;
};

export function Logo({ href = "/" }: Props) {
  return (
    <Link
      href={href}
      data-feedback="custom"
      onClick={() => triggerLogoFeedback()}
      aria-label="BerryJob home"
      className="group inline-flex items-center gap-2.5"
    >
      <span className="logo-gradient flex h-9 w-9 items-center justify-center rounded-xl shadow-card transition-transform duration-200 group-hover:scale-105">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 6C12 4 13.6 2.5 16 2.5C16 4.8 14.3 6.2 12 6Z"
            fill="white"
            fillOpacity="0.95"
          />
          <path
            d="M12 6C12 4.2 10.6 3 8.5 3C8.6 5 10.1 6.2 12 6Z"
            fill="white"
            fillOpacity="0.82"
          />
          <circle cx="9.2" cy="10.8" r="2.7" fill="white" />
          <circle cx="14.8" cy="10.8" r="2.7" fill="white" />
          <circle cx="12" cy="14.8" r="2.9" fill="white" />
          <circle cx="8.6" cy="15.1" r="2.3" fill="white" fillOpacity="0.92" />
          <circle cx="15.4" cy="15.1" r="2.3" fill="white" fillOpacity="0.92" />
          <circle cx="12" cy="18.6" r="2.2" fill="white" fillOpacity="0.88" />
        </svg>
      </span>
      <span className="font-display text-[23px] font-semibold leading-none tracking-[-0.02em] text-text-darkest">
        Berry<span className="italic text-accent">Job</span>
      </span>
    </Link>
  );
}
