"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/anim";

export function useGsapReveal(rootSelector: string, targetSelector: string, revision?: unknown) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(rootSelector);
    if (!root) return;
    const targets = gsap.utils.toArray<HTMLElement>(targetSelector, root);
    if (!targets.length) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(targets, { autoAlpha: 0, y: 18 });
      const triggers = ScrollTrigger.batch(targets, {
        start: "top 91%",
        once: true,
        onEnter: (batch) => gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.62,
          stagger: 0.07,
          ease: "power2.out",
          overwrite: true,
        }),
      });
      ScrollTrigger.refresh();
      return () => {
        triggers.forEach((trigger) => trigger.kill());
        gsap.killTweensOf(targets);
        gsap.set(targets, { clearProps: "all" });
      };
    });

    return () => media.revert();
  }, [rootSelector, targetSelector, revision]);
}