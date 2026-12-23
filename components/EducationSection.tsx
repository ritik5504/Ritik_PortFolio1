"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EDUCATION } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function EducationSection() {
  const { reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !railRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        railRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 65%",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="education"
      ref={sectionRef}
      className="max-w-[1320px] mx-auto px-[18px] md:px-8 py-24 md:py-32 border-t border-line"
      aria-label="Education"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-4">
            Background
          </p>
          <h2 className="section-heading">Education</h2>
        </div>

        <div className="lg:col-span-7 relative pl-7 md:pl-10">
          {/* Vertical hairline that draws down on scroll */}
          <div
            aria-hidden="true"
            className="absolute left-0 top-1 bottom-1 w-[1px] bg-line/40"
          />
          <div
            ref={railRef}
            aria-hidden="true"
            className="absolute left-0 top-1 bottom-1 w-[1px] bg-ink origin-top"
            style={{ transform: reducedMotion ? "scaleY(1)" : "scaleY(0)" }}
          />

          <div className="grid gap-12">
            {EDUCATION.map((edu) => (
              <div key={edu.institution} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] md:-left-[43px] top-2 w-[7px] h-[7px] rounded-full bg-ink"
                />
                <p className="font-mono text-[11.5px] text-mid tracking-[0.06em] mb-2">
                  {edu.period} &nbsp;·&nbsp; {edu.score}
                </p>
                <h3 className="text-[20px] md:text-[24px] font-medium tracking-[-0.02em] text-ink">
                  {edu.institution}
                </h3>
                <p className="text-mid text-[15px] mt-1">
                  {edu.degree} — {edu.location}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
