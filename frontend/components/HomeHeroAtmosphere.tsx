"use client";

import { useEffect, useRef } from "react";
import { HeroVisual } from "@/components/Hero";

export function HomeHeroAtmosphere() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    const showcase = scene?.closest<HTMLElement>(".home-showcase");
    if (!scene || !showcase) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reducedMotion.matches) return;

    let frame = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      const bounds = showcase.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        scene.style.setProperty("--scene-rotate-x", `${-y * 7}deg`);
        scene.style.setProperty("--scene-rotate-y", `${x * 9}deg`);
      });
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      scene.style.setProperty("--scene-rotate-x", "0deg");
      scene.style.setProperty("--scene-rotate-y", "0deg");
    };

    showcase.addEventListener("pointermove", move, { passive: true });
    showcase.addEventListener("pointerleave", reset);
    return () => {
      showcase.removeEventListener("pointermove", move);
      showcase.removeEventListener("pointerleave", reset);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="home-globe" aria-hidden="true">
      <div className="home-orbit-scene" ref={sceneRef}>
        <span className="home-orbit-halo" />
        <span className="home-orbit-ring home-orbit-ring-outer"><i /></span>
        <span className="home-orbit-ring home-orbit-ring-middle"><i /></span>
        <span className="home-orbit-ring home-orbit-ring-inner"><i /></span>
        <div className="home-orbit-core"><HeroVisual /></div>
        <span className="home-orbit-node home-orbit-node-one" />
        <span className="home-orbit-node home-orbit-node-two" />
        <span className="home-orbit-node home-orbit-node-three" />
        <span className="home-orbit-node home-orbit-node-four" />
      </div>
    </div>
  );
}
