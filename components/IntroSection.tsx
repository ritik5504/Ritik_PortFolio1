"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROFILE } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function IntroSection() {
  const { reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);

  const words = PROFILE.intro.statement.split(" ");

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 85%",
              end: "top 35%",
              scrub: true,
            },
          }
        );
      }

      const els = wordsRef.current.filter(Boolean);
      if (els.length > 0) {
        gsap.fromTo(
          els,
          { color: "var(--mid)", opacity: 0.45 },
          {
            color: "var(--ink)",
            opacity: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "center 40%",
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="relative max-w-[1320px] mx-auto px-[18px] md:px-8 pt-24 pb-20 md:pt-36 md:pb-28"
    >
      <div
        ref={lineRef}
        aria-hidden="true"
        className="w-full h-[1px] bg-line origin-left mb-14 md:mb-20"
        style={{ transform: reducedMotion ? "scaleX(1)" : "scaleX(0)" }}
      />
      <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-8">
        About
      </p>
      <h2 className="section-heading max-w-[16em]">
        {words.map((word, idx) => (
          <React.Fragment key={idx}>
            <span
              ref={(el) => {
                if (el) wordsRef.current[idx] = el;
              }}
              className="inline-block"
            >
              {word}
            </span>{" "}
          </React.Fragment>
        ))}
      </h2>
      <p className="mt-10 max-w-[40em] text-[16px] md:text-[18px] leading-[1.55] text-mid">
        {PROFILE.intro.lead}
      </p>
    </section>
  );
}
