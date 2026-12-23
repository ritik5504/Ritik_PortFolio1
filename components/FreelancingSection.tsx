"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FREELANCE_PROJECTS, type FreelanceProject } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

function ProjectImage({
  src,
  alt,
  initials,
  className = "",
}: {
  src: string;
  alt: string;
  initials: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1d1d21] to-[#0a0a0b] ${className}`}
      >
        <span className="font-mono text-4xl font-medium tracking-[0.12em] text-mid">
          {initials}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover object-top block ${className}`}
      loading="lazy"
    />
  );
}

function FreelanceCard({
  project,
  onOpen,
  reducedMotion,
}: {
  project: FreelanceProject;
  onOpen: (project: FreelanceProject, trigger: HTMLElement | null) => void;
  reducedMotion: boolean;
}) {
  const visibleTech = project.techStack.slice(0, 5);
  const extraCount = project.techStack.length - visibleTech.length;

  return (
    <motion.article
      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group border border-line rounded-[20px] bg-[rgba(244,241,234,0.02)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-transform duration-300 ease-out hover:-translate-y-1 hover:border-ink/35"
    >
      {/* Left Screenshot */}
      <div className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden border-b lg:border-b-0 lg:border-r border-line bg-[#111113]">
        <ProjectImage
          src={project.image}
          alt={project.imageAlt}
          initials={project.initials}
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <span className="absolute top-4 left-4 px-3 py-1 rounded-full border border-line bg-bg/85 backdrop-blur-sm font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink">
          {project.badge}
        </span>
      </div>

      {/* Right Body */}
      <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between gap-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-mid mb-1.5">
            {project.role}
          </p>
          <h3 className="text-[22px] md:text-[26px] font-medium tracking-[-0.025em] leading-[1.15] text-ink">
            {project.title}
          </h3>
        </div>

        <p className="text-[14.5px] leading-[1.55] text-mid line-clamp-2">
          {project.shortDescription}
        </p>

        {/* Up to 5 tech chips + "+N more" */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {visibleTech.map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-1 rounded-full border border-line font-mono text-[10.5px] text-mid"
            >
              {tech}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="px-2.5 py-1 rounded-full border border-line font-mono text-[10.5px] text-ink">
              +{extraCount} more
            </span>
          )}
        </div>

        {/* Actions (min 44px height) */}
        <div className="mt-auto pt-4 flex flex-wrap items-center gap-2.5 border-t border-line">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-ink text-bg font-medium text-[12px] tracking-[0.05em] uppercase no-underline transition-opacity hover:opacity-85"
          >
            Live Demo
          </a>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full border border-ink/55 text-ink font-medium text-[12px] tracking-[0.05em] uppercase no-underline transition-colors hover:bg-ink hover:text-bg"
          >
            GitHub
          </a>
          <button
            type="button"
            onClick={(e) => onOpen(project, e.currentTarget)}
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full font-mono text-[11px] uppercase tracking-[0.06em] text-mid hover:text-ink transition-colors bg-transparent border-0 cursor-pointer ml-auto"
          >
            View details →
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function FreelanceModal({
  project,
  onClose,
  reducedMotion,
}: {
  project: FreelanceProject;
  onClose: () => void;
  reducedMotion: boolean;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`modal-title-${project.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.2 }}
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 overflow-y-auto"
    >
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[780px] max-h-[90svh] overflow-y-auto rounded-[20px] border border-line bg-bg text-ink"
      >
        {/* Close button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full border border-line bg-bg/85 backdrop-blur-sm flex items-center justify-center text-ink hover:bg-ink hover:text-bg transition-colors cursor-pointer"
        >
          <span aria-hidden="true" className="text-lg leading-none">
            ×
          </span>
        </button>

        {/* 1. Hero screenshot */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line bg-[#111113]">
          <ProjectImage
            src={project.image}
            alt={project.imageAlt}
            initials={project.initials}
          />
        </div>

        <div className="p-6 md:p-8 flex flex-col gap-6 max-w-[65ch]">
          {/* 2. Title, category, role */}
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-mid mb-2">
              {project.category} &nbsp;·&nbsp; {project.role}
            </p>
            <h3
              id={`modal-title-${project.id}`}
              className="text-[clamp(26px,3.6vw,40px)] font-normal tracking-[-0.04em] leading-[1.08] text-ink"
            >
              {project.title}
            </h3>
            <p className="mt-2 text-[14px] text-mid">{project.client}</p>
          </div>

          {/* 3. Full description */}
          <p className="text-[15.5px] leading-[1.65] text-ink/90">
            {project.description}
          </p>

          {/* 4. Key features */}
          <div className="border-t border-line pt-5">
            <h4 className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-3">
              Key Features & Contributions
            </h4>
            <ul className="list-none grid gap-2.5 text-[14.5px] leading-[1.55] text-ink/90">
              {project.features.map((feat, idx) => (
                <li
                  key={idx}
                  className="pl-4 relative before:content-['—'] before:absolute before:left-0 before:text-mid"
                >
                  {feat}
                </li>
              ))}
            </ul>
          </div>

          {/* 5. Tech stack chips */}
          <div className="border-t border-line pt-5">
            <h4 className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-3">
              Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full border border-line font-mono text-[11px] text-ink/90"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* 6. Project status block */}
          <div className="border-t border-line pt-5">
            <h4 className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-3">
              Project Status
            </h4>
            <ul className="list-none grid gap-2.5">
              {project.status.map((item, idx) => {
                const isLive = item.state === "live";
                return (
                  <li
                    key={idx}
                    className="flex flex-wrap sm:flex-nowrap items-start gap-3 text-[14px] leading-[1.5]"
                  >
                    <span
                      className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full border font-mono text-[10.5px] uppercase tracking-[0.06em] ${
                        isLive
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-amber-500/40 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {isLive ? "Live" : "Planned"}
                    </span>
                    <span className="text-ink/85">{item.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* 7. Key learning */}
          <div className="border-t border-line pt-5">
            <h4 className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-2">
              Key Learning
            </h4>
            <p className="text-[14.5px] leading-[1.6] text-mid">
              {project.keyLearning}
            </p>
          </div>

          {/* 8. Buttons */}
          <div className="border-t border-line pt-5 flex flex-wrap gap-3">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-ink text-bg font-medium text-[12px] tracking-[0.05em] uppercase no-underline transition-opacity hover:opacity-85"
            >
              Live Demo
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full border border-ink/55 text-ink font-medium text-[12px] tracking-[0.05em] uppercase no-underline transition-colors hover:bg-ink hover:text-bg"
            >
              GitHub
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function FreelancingSection() {
  const { pause, resume, reducedMotion } = useSmoothScroll();
  const [activeProject, setActiveProject] = useState<FreelanceProject | null>(
    null
  );
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const openModal = (project: FreelanceProject, trigger: HTMLElement | null) => {
    lastTriggerRef.current = trigger;
    setActiveProject(project);
    pause();
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setActiveProject(null);
    resume();
    document.body.style.overflow = "";
    lastTriggerRef.current?.focus();
  };

  useEffect(() => {
    return () => {
      resume();
      document.body.style.overflow = "";
    };
  }, [resume]);

  return (
    <section
      id="freelancing"
      className="max-w-[1320px] mx-auto px-[18px] md:px-8 py-24 md:py-32 border-t border-line"
      aria-label="Freelancing and client projects"
    >
      <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-4">
            Freelancing
          </p>
          <h2 className="section-heading">Client Work</h2>
        </div>
        <p className="font-mono text-[11.5px] text-mid">
          {FREELANCE_PROJECTS.length}{" "}
          {FREELANCE_PROJECTS.length === 1 ? "Project" : "Projects"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {FREELANCE_PROJECTS.map((project) => (
          <FreelanceCard
            key={project.id}
            project={project}
            onOpen={openModal}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>

      <AnimatePresence>
        {activeProject && (
          <FreelanceModal
            project={activeProject}
            onClose={closeModal}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
