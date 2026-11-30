"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/anim";

type Metric = { value: string; label: string };

function counterParts(value: string) {
  const match = value.match(/^(\D*)([\d,]+)(.*)$/);
  if (!match) return null;
  return { prefix: match[1], target: Number(match[2].replace(/,/g, "")), suffix: match[3] };
}

export function HomeFlowChart({ metrics }: { metrics: Metric[] }) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const chart = chartRef.current;
    const path = chart?.querySelector<SVGPathElement>("[data-flow-path]");
    if (!chart || !path) return;

    const nodes = Array.from(chart.querySelectorAll<SVGCircleElement>("[data-flow-node]"));
    const counters = Array.from(chart.querySelectorAll<HTMLElement>("[data-flow-counter]"));
    const originalValues = counters.map((counter) => counter.textContent ?? "");
    const motion = gsap.matchMedia();

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.set(nodes, { autoAlpha: 0, scale: 0, transformOrigin: "center center" });

      const timeline = gsap.timeline({
        scrollTrigger: { trigger: chart, start: "top 78%", once: true },
      });
      timeline.to(path, { strokeDashoffset: 0, duration: 1.5, ease: "power2.out" }, 0);
      nodes.forEach((node, index) => {
        timeline.to(node, { autoAlpha: 1, scale: 1, duration: 0.28, ease: "back.out(1.7)" }, 0.35 + index * 0.18);
      });
      counters.forEach((element) => {
        const parts = counterParts(element.dataset.value ?? element.textContent ?? "");
        if (!parts || !Number.isFinite(parts.target)) return;
        const count = { value: 0 };
        element.textContent = `${parts.prefix}0${parts.suffix}`;
        timeline.to(count, {
          value: parts.target,
          duration: 1.15,
          ease: "power1.out",
          snap: { value: 1 },
          onUpdate: () => { element.textContent = `${parts.prefix}${Math.round(count.value).toLocaleString()}${parts.suffix}`; },
        }, 0.28);
      });

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();
        counters.forEach((counter, index) => { counter.textContent = originalValues[index]; });
      };
    });

    return () => motion.revert();
  }, [metrics]);

  return (
    <div className="home-growth-chart" ref={chartRef} data-home-reveal>
      <div className="home-growth-chart-heading"><span>COMPANY SNAPSHOT</span><span>MEASURED MOMENTUM</span></div>
      <svg className="home-growth-chart-plot" viewBox="0 0 860 160" preserveAspectRatio="none" role="img" aria-label="Illustrative upward trend line above company metrics">
        <path className="home-growth-chart-guide" d="M16 40H844 M16 82H844 M16 124H844" />
        <path className="home-growth-chart-line" data-flow-path d="M18 127 C102 125 126 107 190 108 S282 115 354 83 S456 98 524 73 S650 62 714 48 S794 37 842 26" />
        <circle className="home-growth-chart-node" data-flow-node cx="18" cy="127" r="5" />
        <circle className="home-growth-chart-node" data-flow-node cx="190" cy="108" r="5" />
        <circle className="home-growth-chart-node" data-flow-node cx="354" cy="83" r="5" />
        <circle className="home-growth-chart-node" data-flow-node cx="524" cy="73" r="5" />
        <circle className="home-growth-chart-node" data-flow-node cx="714" cy="48" r="5" />
        <circle className="home-growth-chart-node" data-flow-node cx="842" cy="26" r="5" />
      </svg>
      <dl className="home-metrics">
        {metrics.map((metric) => <div key={metric.label}>
          <dd data-flow-counter data-value={metric.value}>{metric.value}</dd>
          <dt>{metric.label}</dt>
        </div>)}
      </dl>
    </div>
  );
}