"use client";

import dynamic from "next/dynamic";

const CocoaJar3D = dynamic(
  () => import("@/components/3d/CocoaJar3D").then((m) => m.CocoaJar3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto h-[250px] w-full max-w-[340px] sm:h-[310px]" />
    ),
  },
);

const steps = [
  {
    number: "01",
    title: "Upload your resume once",
    description:
      "AI extracts your skills, experience, and MBO, HBO, or WO track straight into your profile.",
  },
  {
    number: "02",
    title: "Verified Dutch listings & MBO fit",
    description:
      "Fresh Adzuna NL roles checked for expiry dates, scored 0–100 against your real profile.",
  },
  {
    number: "03",
    title: "Research & tailor in one click",
    description:
      "Generate a 9-field company brief, a tailored PDF resume, and a custom cover letter on the spot.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-b border-border bg-surface px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="anim-fade flex flex-col items-center justify-center rounded-3xl border border-border bg-surface-tertiary px-6 py-10">
          <CocoaJar3D />
          <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
            Tap the jar
          </p>
        </div>

        <div>
          <p className="anim-fade text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
            How it works
          </p>
          <h2 className="font-display mt-3 text-[clamp(2.2rem,4.5vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.025em] text-text-darkest">
            <span className="line-mask">
              <span className="line">Everything smooth,</span>
            </span>
            <span className="line-mask">
              <span className="line">
                nothing <em className="italic-accent text-accent">messy.</em>
              </span>
            </span>
          </h2>

          <ol className="mt-9 divide-y divide-border border-t border-border">
            {steps.map((step) => (
              <li
                key={step.number}
                className="anim-fade grid grid-cols-[2.5rem_1fr] gap-4 py-6"
              >
                <span className="font-display text-lg font-medium tabular-nums text-accent">
                  {step.number}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-1 max-w-[52ch] text-sm leading-6 text-text-secondary">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
