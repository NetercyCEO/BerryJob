"use client";

import React, { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { waitForLoaderReveal } from "@/lib/sceneReady";

gsap.registerPlugin(ScrollTrigger);

/**
 * Coordinates GSAP on-load Hero line reveals + restrained ScrollTrigger
 * choreography across story sections (skipping `data-motion="calm"`).
 */
export function LandingMotion({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const mm = gsap.matchMedia();
    let cancelled = false;

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(".line, .anim-fade", {
        clearProps: "all",
        opacity: 1,
        yPercent: 0,
      });
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      waitForLoaderReveal(2400).then(() => {
        if (cancelled) return;
        const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
        heroTl
          .from(".hero .line", {
            yPercent: 105,
            opacity: 0,
            duration: 0.85,
            stagger: 0.08,
            clearProps: "transform",
          })
          .from(
            ".hero .anim-fade",
            {
              y: 14,
              opacity: 0,
              duration: 0.6,
              stagger: 0.07,
              clearProps: "transform",
            },
            "-=0.45",
          );
      });

      gsap.utils
        .toArray<HTMLElement>('section:not(.hero):not([data-motion="calm"])')
        .forEach((sec) => {
          const lines = sec.querySelectorAll(".line");
          const items = sec.querySelectorAll(".anim-fade");
          if (lines.length) {
            gsap.from(lines, {
              yPercent: 105,
              opacity: 0,
              duration: 0.8,
              stagger: 0.07,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: { trigger: sec, start: "top 84%", once: true },
            });
          }
          if (items.length) {
            gsap.from(items, {
              y: 18,
              opacity: 0,
              duration: 0.65,
              stagger: 0.07,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: { trigger: sec, start: "top 82%", once: true },
            });
          }
        });
    });

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  return <>{children}</>;
}
