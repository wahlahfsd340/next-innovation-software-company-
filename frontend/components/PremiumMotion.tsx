"use client";

import { useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "@/anim";

export function CinematicPreloader() {
  const [progress, setProgress] = useState(0);
  const [complete, setComplete] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("ni-preloader-seen")) {
      setComplete(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { value: 0 };
    let fadeOut: gsap.core.Tween | undefined;
    const tween = gsap.to(state, {
      value: 100,
      duration: reduce ? 0.15 : 3.6,
      ease: "power2.out",
      onUpdate: () => setProgress(Math.round(state.value)),
      onComplete: () => {
        sessionStorage.setItem("ni-preloader-seen", "true");
        setExiting(true);
        fadeOut = gsap.delayedCall(reduce ? 0 : 0.5, () => setComplete(true));
      },
    });
    return () => { tween.kill(); fadeOut?.kill(); };
  }, []);

  if (complete) return null;
  return (
    <div className={`ni-preloader${exiting ? " is-exiting" : ""}`} role="status" aria-live="polite">
      <div className="ni-preloader-mark">
        <span className="ni-preloader-monogram">NI</span>
        <span className="ni-preloader-name">NEXT INNOVATIONS</span>
      </div>
      <div className="ni-preloader-track"><span style={{ width: `${progress}%` }} /></div>
      <strong className="ni-preloader-count">{String(progress).padStart(3, "0")}<small>%</small></strong>
    </div>
  );
}

export function PremiumMotion() {
  useEffect(() => {
    const home = document.querySelector<HTMLElement>(".home-page");
    if (!home) return;

    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanups: Array<() => void> = [];
    const interactiveElements: HTMLElement[] = [];

    const context = gsap.context(() => {
      if (reduce) return;

      gsap.utils.toArray<HTMLElement>("[data-home-reveal]", home).forEach((element, index) => {
        const cards = element.closest(".home-audience-grid, .home-market-grid, .home-service-list, .home-tech-grid, .home-value-grid, .home-process-grid");
        const siblings = cards ? Array.from(cards.querySelectorAll<HTMLElement>("[data-home-reveal]")) : [];
        const siblingIndex = siblings.indexOf(element);
        const fromLeft = siblingIndex >= 0 ? siblingIndex % 2 === 0 : index % 2 === 0;

        gsap.fromTo(element,
          {
            opacity: 0,
            y: 32,
            x: cards ? (fromLeft ? -48 : 48) : 0,
            rotate: cards ? (fromLeft ? -2.5 : 2.5) : 0,
            scale: 0.985,
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotate: 0,
            scale: 1,
            duration: 0.82,
            delay: cards && siblingIndex >= 0 ? (siblingIndex % 4) * 0.08 : 0,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 88%", once: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-count]", home).forEach((element) => {
        const end = Number(element.dataset.count ?? 0);
        const suffix = element.dataset.suffix ?? "";
        const value = { current: 0 };

        gsap.to(value, {
          current: end,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 92%", once: true },
          onUpdate: () => { element.textContent = `${Math.round(value.current)}${suffix}`; },
        });
      });

      gsap.utils.toArray<HTMLElement>(".home-story-art, .home-showcase, .home-final-cta", home).forEach((element) => {
        gsap.to(element, {
          yPercent: -4,
          ease: "none",
          scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: 1.2 },
        });
      });

      gsap.utils.toArray<HTMLElement>(".home-value-card, .home-proof-card, .home-testimonial-grid figure", home).forEach((card, index) => {
        gsap.to(card, {
          rotateX: index % 2 === 0 ? 1.2 : -1.2,
          transformPerspective: 900,
          duration: 2.8 + (index % 3) * 0.45,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: index * 0.12,
          scrollTrigger: {
            trigger: card,
            start: "top bottom",
            end: "bottom top",
            toggleActions: "play pause resume pause",
          },
        });
      });

      home.querySelectorAll<HTMLElement>(".home-case-slider-slide > a, .home-market-card, .home-tech-card").forEach((card) => {
        interactiveElements.push(card);
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const bounds = card.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          gsap.to(card, { rotateY: x * 5, rotateX: y * -5, y: -5, duration: 0.35, overwrite: true, transformPerspective: 900 });
        };
        const reset = () => gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.5, ease: "power2.out" });
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", reset);
        cleanups.push(() => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", reset); });
      });

      home.querySelectorAll<HTMLElement>(".home-button-primary").forEach((button) => {
        interactiveElements.push(button);
        const move = (event: PointerEvent) => {
          const bounds = button.getBoundingClientRect();
          gsap.to(button, {
            x: (event.clientX - bounds.left - bounds.width / 2) * 0.12,
            y: (event.clientY - bounds.top - bounds.height / 2) * 0.12,
            duration: 0.25,
          });
        };
        const reset = () => gsap.to(button, { x: 0, y: 0, duration: 0.35, ease: "power2.out" });
        button.addEventListener("pointermove", move);
        button.addEventListener("pointerleave", reset);
        cleanups.push(() => { button.removeEventListener("pointermove", move); button.removeEventListener("pointerleave", reset); });
      });
    }, home);

    const header = document.querySelector<HTMLElement>("header.site-header, body > div header");
    const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    cleanups.push(() => window.removeEventListener("scroll", onScroll));

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      gsap.killTweensOf(interactiveElements);
      context.revert();
    };
  }, []);

  return null;
}
