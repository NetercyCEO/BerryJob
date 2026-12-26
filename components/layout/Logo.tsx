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
    loading: () => <Berry3DMarkSvg className="h-10 w-10 md:h-11 md:w-11" />,
  },
);

type Props = {
  href?: string;
  showWordmark?: boolean;
};

export function Logo({ href = "/", showWordmark = false }: Props) {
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
        <span className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center transition-transform duration-300 ease-premium group-hover:scale-105 md:h-11 md:w-11 [&>div]:h-full [&>div]:w-full [&_canvas]:h-full [&_canvas]:w-full [&_svg]:h-full [&_svg]:w-full">
          <BerryLogo3D />
        </span>
        {showWordmark && (
          <span className="font-display text-[23px] font-semibold leading-none tracking-[-0.02em] text-text-darkest">
            Berry<span className="italic text-accent">Job</span>
          </span>
        )}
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
