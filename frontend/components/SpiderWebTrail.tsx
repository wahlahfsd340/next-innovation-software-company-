"use client";

import { useEffect, useRef } from "react";

type WebStamp = { x: number; y: number; born: number; phase: number };

const SPOKES = 7;
const RINGS = 4;
const LIFETIME = 1900;

function drawWeb(context: CanvasRenderingContext2D, stamp: WebStamp, opacity: number, light: boolean) {
  const radius = 54 + Math.sin(stamp.phase) * 3;
  const color = light ? "20, 107, 151" : "119, 222, 255";
  context.strokeStyle = `rgba(${color}, ${opacity * 0.62})`;
  context.lineWidth = 1;
  context.beginPath();
  for (let spoke = 0; spoke < SPOKES; spoke++) {
    const angle = (Math.PI * 2 * spoke) / SPOKES + stamp.phase * 0.05;
    context.moveTo(stamp.x, stamp.y);
    context.lineTo(stamp.x + Math.cos(angle) * radius, stamp.y + Math.sin(angle) * radius);
  }
  context.stroke();

  for (let ring = 1; ring <= RINGS; ring++) {
    const points: Array<{ x: number; y: number }> = [];
    const ringRadius = (radius * ring) / RINGS;
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const angle = (Math.PI * 2 * spoke) / SPOKES + stamp.phase * 0.05 + ring * 0.045;
      points.push({ x: stamp.x + Math.cos(angle) * ringRadius, y: stamp.y + Math.sin(angle) * ringRadius });
    }
    context.beginPath();
    points.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.closePath();
    context.globalAlpha = opacity * (0.4 + ring * 0.05);
    context.stroke();
  }

  context.globalAlpha = opacity * 0.82;
  context.fillStyle = `rgb(${color})`;
  context.beginPath();
  context.arc(stamp.x, stamp.y, 1.8, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
}

export function SpiderWebTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let phase = 0;
    let stamps: WebStamp[] = [];
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
    };
    const draw = (time: number) => {
      frame = 0;
      if (document.hidden) return;
      if (time - lastFrame < 1000 / 30) {
        frame = requestAnimationFrame(draw);
        return;
      }
      lastFrame = time;
      context.clearRect(0, 0, width, height);
      stamps = stamps.filter((stamp) => time - stamp.born < LIFETIME);
      const light = document.documentElement.dataset.theme === "light";
      stamps.forEach((stamp) => drawWeb(context, stamp, 1 - (time - stamp.born) / LIFETIME, light));
      if (stamps.length) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType !== "mouse") return;
      const previous = stamps[stamps.length - 1];
      if (previous && Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 38) return;
      stamps.push({ x: event.clientX, y: event.clientY, born: performance.now(), phase: phase++ });
      if (stamps.length > 4) stamps.shift();
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const clear = () => {
      stamps = [];
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      context.clearRect(0, 0, width, height);
    };
    const syncMotionPreference = () => {
      clear();
      if (finePointer.matches && !reducedMotion.matches) resize();
    };

    syncMotionPreference();
    window.addEventListener("resize", syncMotionPreference, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", clear);
    finePointer.addEventListener("change", syncMotionPreference);
    reducedMotion.addEventListener("change", syncMotionPreference);
    return () => {
      window.removeEventListener("resize", syncMotionPreference);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", clear);
      finePointer.removeEventListener("change", syncMotionPreference);
      reducedMotion.removeEventListener("change", syncMotionPreference);
      if (frame) cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
    };
  }, []);

  return <canvas ref={canvasRef} className="spider-web-trail" aria-hidden="true" />;
}