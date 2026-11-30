"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { gsap } from "@/anim";

export function HomeCaseSlider({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    let frame = 0;
    const updateActive = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const center = viewport.scrollLeft + viewport.clientWidth / 2;
        const elements = Array.from(track.children) as HTMLElement[];
        const nearest = elements.reduce((best, element, index) => {
          const elementCenter = element.offsetLeft + element.offsetWidth / 2;
          const bestCenter = elements[best].offsetLeft + elements[best].offsetWidth / 2;
          return Math.abs(elementCenter - center) < Math.abs(bestCenter - center) ? index : best;
        }, 0);
        setActiveIndex((current) => current === nearest ? current : nearest);
      });
    };
    viewport.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("scroll", updateActive);
    };
  }, [slides.length]);

  const goTo = (index: number) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!viewport || !slide) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(viewport, {
      scrollLeft: slide.offsetLeft,
      duration: reducedMotion ? 0 : 0.62,
      ease: "power3.out",
      overwrite: true,
    });
    setActiveIndex(index);
  };

  if (!slides.length) return null;

  return (
    <div className="home-case-slider" data-home-reveal>
      <div className="home-case-slider-controls">
        <span>FEATURED PROJECTS · {String(slides.length).padStart(2, "0")}</span>
        <div>
          <button type="button" aria-label="Previous featured project" disabled={activeIndex === 0} onClick={() => goTo(activeIndex - 1)}><ChevronLeft size={18} /></button>
          <button type="button" aria-label="Next featured project" disabled={activeIndex >= slides.length - 1} onClick={() => goTo(activeIndex + 1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div ref={viewportRef} className="home-case-slider-viewport" role="region" aria-label="Featured projects" aria-roledescription="carousel">
        <div ref={trackRef} className="home-case-slider-track">
          {slides.map((slide, index) => <div className="home-case-slider-slide" key={index} data-home-reveal role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>{slide}</div>)}
        </div>
      </div>
      <div className="home-case-slider-dots" role="group" aria-label="Choose a featured project">
        {slides.map((_, index) => <button key={index} type="button" aria-label={`Go to featured project ${index + 1}`} aria-current={index === activeIndex ? "true" : undefined} onClick={() => goTo(index)} />)}
      </div>
      <span className="sr-only" aria-live="polite">Project {activeIndex + 1} of {slides.length}</span>
    </div>
  );
}