"use client";

import dynamic from "next/dynamic";

const CocoaJar3D = dynamic(
  () => import("@/components/3d/CocoaJar3D").then((m) => m.CocoaJar3D),
  {
    ssr: false,
    loading: () => <div className="mx-auto h-[210px] w-[250px]" />,
  },
);

export default function Loading() {
  return (
    <div className="landing-hero-glow flex min-h-[100svh] flex-col items-center justify-center gap-3 bg-background px-4 text-center">
      <CocoaJar3D
        immediate
        interactive={false}
        className="h-[210px] w-[250px]"
      />
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
        Loading BerryJob...
      </p>
    </div>
  );
}
