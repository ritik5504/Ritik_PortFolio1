"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CERTIFICATIONS } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function CertificationsSection() {
  const { reducedMotion } = useSmoothScroll();
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (reducedMotion || !listRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-cert]").forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: row,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    }, listRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="certifications"
      aria-label="Certifications"
      className="border-t border-line py-20 md:py-28"
    >
      <div className="max-w-[1320px] mx-auto px-[18px] md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 flex flex-col gap-6">
            <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid">
              Certifications
            </p>
            <h2 className="text-[clamp(32px,4.2vw,64px)] font-normal tracking-[-0.045em] leading-[1.02]">
              Credentials
              <br />
              <span className="text-mid">I have earned.</span>
            </h2>
            <p className="text-[15px] leading-[1.6] text-mid max-w-[26em]">
              Cloud fundamentals and security coursework. Open any certificate
              to view the original document.
            </p>
            <p className="font-mono text-[11.5px] text-mid tracking-[0.06em]">
              {String(CERTIFICATIONS.length).padStart(2, "0")} /{" "}
              {String(CERTIFICATIONS.length).padStart(2, "0")} listed
            </p>
          </div>
        </div>

        <ul ref={listRef} className="lg:col-span-7 list-none">
          {CERTIFICATIONS.map((cert, index) => (
            <li
              key={cert.title}
              data-cert
              className="border-t border-line last:border-b"
            >
              <a
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${cert.title} certificate (${cert.issuer}, ${cert.date})`}
                className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-5 md:gap-8 py-8 md:py-10 outline-none
                  after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:origin-left
                  after:scale-x-0 after:bg-ink after:transition-transform after:duration-500
                  hover:after:scale-x-100 focus-visible:after:scale-x-100"
              >
                <span className="font-mono text-[11.5px] text-mid tracking-[0.06em]">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="flex flex-col gap-2 transition-transform duration-500 group-hover:translate-x-2 group-focus-visible:translate-x-2">
                  <span className="text-[clamp(20px,2.2vw,32px)] leading-[1.15] tracking-[-0.03em]">
                    {cert.title}
                  </span>
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid">
                    {cert.issuer} · {cert.date}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className="grid place-items-center w-11 h-11 rounded-full border border-line text-[15px]
                    transition-all duration-300 group-hover:bg-ink group-hover:text-bg group-hover:border-ink
                    group-hover:rotate-45 group-focus-visible:bg-ink group-focus-visible:text-bg"
                >
                  →
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
