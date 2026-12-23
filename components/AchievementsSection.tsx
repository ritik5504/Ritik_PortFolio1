"use client";

import React, { useEffect, useRef, useState } from "react";
import { ACHIEVEMENTS, type Achievement } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

function formatNumber(n: number, format?: "comma" | "plain") {
  if (format === "comma") return Math.round(n).toLocaleString("en-US");
  return String(Math.round(n));
}

function CounterCard({ item }: { item: Achievement }) {
  const { reducedMotion } = useSmoothScroll();
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(reducedMotion ? item.value : 0);
  const hasRun = useRef(false);

  useEffect(() => {
    if (reducedMotion || !ref.current) {
      setCount(item.value);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasRun.current) {
          hasRun.current = true;
          const duration = 1200;
          const start = performance.now();
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setCount(item.value * eased);
            if (t < 1) requestAnimationFrame(step);
            else setCount(item.value);
          };
          requestAnimationFrame(step);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    io.observe(ref.current);
    return () => io.disconnect();
  }, [item.value, reducedMotion]);

  const content = (
    <div ref={ref} className="border-t border-line pt-6 pb-8 flex flex-col gap-3">
      <div className="font-normal text-[clamp(44px,6vw,84px)] leading-none tracking-[-0.045em] text-ink">
        {formatNumber(count, item.displayFormat)}
        {item.suffix}
      </div>
      <div className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid">
        {item.label}
      </div>
      <p className="text-[14.5px] text-mid leading-[1.45]">{item.caption}</p>
    </div>
  );

  if (item.href) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className="block no-underline hover:opacity-80 transition-opacity"
      >
        {content}
      </a>
    );
  }
  return content;
}

export function AchievementsSection() {
  return (
    <section
      id="numbers"
      className="max-w-[1320px] mx-auto px-[18px] md:px-8 py-24 md:py-32 border-t border-line"
      aria-label="Experience in numbers"
    >
      <div className="mb-14">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-4">
          Experience in Numbers
        </p>
        <h2 className="section-heading">Milestones & Output</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
        {ACHIEVEMENTS.map((item) => (
          <CounterCard key={item.label} item={item} />
        ))}
      </div>
    </section>
  );
}
