"use client";

import React, { useRef, useState } from "react";
import { LINKS, PROFILE } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

const DRIVE_DOWNLOAD_URL =
  "https://drive.google.com/uc?export=download&id=1G5XsphwfeBXO2qCmesEL7EqgacQNlu1Z";

function MagneticLink({
  href,
  label,
  value,
  external = true,
}: {
  href: string;
  label: string;
  value: string;
  external?: boolean;
}) {
  const { reducedMotion } = useSmoothScroll();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-18, Math.min(18, dx * 0.25)),
      y: Math.max(-12, Math.min(12, dy * 0.25)),
    });
  };

  const onLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition:
          offset.x === 0 && offset.y === 0
            ? "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)"
            : "transform 0.08s linear",
      }}
      className="group flex items-center justify-between gap-4 border-t border-line py-5 text-ink no-underline hover:border-ink/50 transition-colors"
    >
      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-mid group-hover:text-ink transition-colors">
        {label}
      </span>
      <span className="flex items-center gap-3 text-[clamp(18px,2.2vw,28px)] font-normal tracking-[-0.025em] group-hover:text-ink transition-colors">
        <span className="truncate">{value}</span>
        <span
          aria-hidden="true"
          className="font-mono text-sm text-mid transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ink"
        >
          ↗
        </span>
      </span>
    </a>
  );
}

export function ContactFooter() {
  const { reducedMotion } = useSmoothScroll();
  const headlineRef = useRef<HTMLHeadingElement>(null);

  const onHeadlineMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !headlineRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    headlineRef.current.style.transform = `translate3d(${nx * 14}px, ${ny * 10}px, 0)`;
  };

  const onHeadlineLeave = () => {
    if (headlineRef.current) {
      headlineRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <footer
      id="contact"
      className="border-t border-line bg-bg pt-24 pb-12 md:pt-36 md:pb-16"
    >
      <div className="max-w-[1320px] mx-auto px-[18px] md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-mid">
            Contact
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink/90">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
            />
            Open to SDE / Full Stack Roles
          </span>
        </div>

        <div
          onPointerMove={onHeadlineMove}
          onPointerLeave={onHeadlineLeave}
          className="mb-14 md:mb-20 overflow-hidden"
        >
          <h2
            ref={headlineRef}
            style={{
              transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="font-normal text-[clamp(44px,7.8vw,128px)] leading-[0.96] tracking-[-0.055em] text-ink"
          >
            Let&apos;s build something.
          </h2>
        </div>

        {/* Clean 2-column hairline contact directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mb-16">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="grid gap-3 max-w-[34ch]">
              <p className="text-[17px] md:text-[18px] leading-[1.55] text-ink/90">
                {PROFILE.status}
              </p>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid">
                {PROFILE.location}
              </p>
            </div>

            {/* Resume CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={LINKS.resumePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full bg-ink text-bg font-medium text-[12px] uppercase tracking-[0.06em] no-underline transition-opacity hover:opacity-85"
              >
                <span>View resume</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href={DRIVE_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full border border-ink/55 text-ink font-medium text-[12px] uppercase tracking-[0.06em] no-underline transition-colors hover:bg-ink hover:text-bg"
              >
                <span>Download resume</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col border-b border-line">
            <MagneticLink
              href={LINKS.email}
              label="Email"
              value={LINKS.emailDisplay}
              external={false}
            />
            <MagneticLink
              href={LINKS.phoneHref}
              label="Phone"
              value={LINKS.phone}
              external={false}
            />
            <MagneticLink
              href={LINKS.linkedin}
              label="LinkedIn"
              value="in/ritik5504"
            />
            <MagneticLink
              href={LINKS.github}
              label="GitHub"
              value="github.com/ritik5504"
            />
            <MagneticLink
              href={LINKS.leetcode}
              label="LeetCode"
              value="leetcode.com/u/ritik5504"
            />
          </div>
        </div>

        <div className="pt-8 border-t border-line flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.06em] text-mid">
          <span>© {new Date().getFullYear()} {PROFILE.fullName}</span>
          <span>{PROFILE.role}</span>
        </div>
      </div>
    </footer>
  );
}
