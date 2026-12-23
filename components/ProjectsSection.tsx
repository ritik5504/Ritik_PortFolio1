"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PROJECTS, type Project } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

function CaseStudy({ project }: { project: Project }) {
  const { reducedMotion } = useSmoothScroll();
  const wrapperRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Play the video only while it is on screen (and never with reduced motion)
  useEffect(() => {
    const v = videoRef.current;
    if (!v || reducedMotion) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.1 }
    );
    io.observe(v);

    return () => io.disconnect();
  }, [reducedMotion]);

  // Scroll-scrubbed reveal: bullets fade in one by one, media frame opens up
  useEffect(() => {
    if (reducedMotion || !wrapperRef.current) return;

    const ctx = gsap.context(() => {
      const bullets = listRef.current ? Array.from(listRef.current.children) : [];

      if (bullets.length) {
        gsap.fromTo(
          bullets,
          { opacity: 0.18, y: 12 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.25,
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }

      if (mediaRef.current) {
        gsap.fromTo(
          mediaRef.current,
          { clipPath: "inset(8% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: wrapperRef.current,
              start: "top 80%",
              end: "top 15%",
              scrub: true,
            },
          }
        );
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <article
      id={project.id}
      ref={wrapperRef}
      className={
        reducedMotion
          ? "py-16 border-t border-line"
          : "relative md:h-[150vh] border-t border-line"
      }
    >
      <div
        className={
          reducedMotion
            ? "max-w-[1320px] mx-auto px-[18px] md:px-8"
            : "md:sticky md:top-0 md:min-h-[100svh] flex items-center max-w-[1320px] mx-auto px-[18px] md:px-8 py-20 md:py-24"
        }
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: number, title, stack, bullets, links */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex items-center justify-between font-mono text-[11.5px] text-mid tracking-[0.06em]">
              <span>{project.index}</span>
              <span>{project.date}</span>
            </div>

            <div>
              <h3 className="text-[clamp(28px,3.6vw,52px)] font-normal tracking-[-0.04em] leading-[1.04]">
                {project.title}
              </h3>
              <p className="mt-2 text-mid text-[15px]">{project.subtitle}</p>
            </div>

            <p className="font-mono text-[11.5px] leading-[1.6] text-mid border-t border-line pt-4">
              {project.stack}
            </p>

            <ul
              ref={listRef}
              className="list-none grid gap-3.5 text-[14.5px] md:text-[15px] leading-[1.55] text-ink"
            >
              {project.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="pl-4 relative before:content-['—'] before:absolute before:left-0 before:text-mid"
                >
                  {bullet}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn"
              >
                GitHub
              </a>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn"
                >
                  Live demo
                </a>
              )}
            </div>
          </div>

          {/* Right: the same video frame for every project */}
          <div className="lg:col-span-7">
            <div
              ref={mediaRef}
              className="relative w-full aspect-[1.59/1] bg-[#131315] border border-line overflow-hidden"
            >
              <video
                ref={videoRef}
                src={project.videoSrc}
                poster={project.posterSrc}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`${project.title} project demo video`}
                className="w-full h-full object-cover block"
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  return (
    <section id="projects" aria-label="Selected projects">
      <div className="max-w-[1320px] mx-auto px-[18px] md:px-8 pb-10 flex items-baseline justify-between">
        <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid">
          Selected Work
        </p>
        <p className="font-mono text-[11.5px] text-mid">
          {PROJECTS.length} Case Studies
        </p>
      </div>

      {PROJECTS.map((project) => (
        <CaseStudy key={project.id} project={project} />
      ))}
    </section>
  );
}