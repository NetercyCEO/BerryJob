"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Berry3DMarkSvg } from "@/components/3d/BerryLogo3D";
import { IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { triggerLogoFeedback } from "@/lib/feedback";

const BerryLogo3D = dynamic(
  () => import("@/components/3d/BerryLogo3D").then((m) => m.BerryLogo3D),
  {
    ssr: false,
    loading: () => <Berry3DMarkSvg className="h-10 w-10" />,
  },
);

type Props = {
  href?: string;
};

export function Logo({ href = "/" }: Props) {
  const router = useRouter();

  return (
    <span className="relative inline-flex">
      <Link
        href={href}
        data-feedback="custom"
        onClick={() => triggerLogoFeedback()}
        aria-label="BerryJob home"
        className="group inline-flex items-center gap-2"
      >
        <span className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
          <BerryLogo3D />
        </span>
        <span className="hidden font-display text-[23px] font-semibold leading-none tracking-[-0.02em] text-text-darkest md:inline">
          Berry<span className="italic text-accent">Job</span>
        </span>
      </Link>
      <IOSHapticOverlay
        className="rounded-xl"
        stopPropagation
        onTap={() => {
          triggerLogoFeedback();
          router.push(href);
        }}
      />
    </span>
  );
}
