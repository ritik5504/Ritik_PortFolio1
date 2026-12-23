"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_ITEMS, PROFILE } from "@/data/profile";
import { useSmoothScroll } from "./SmoothScrollProvider";

export function Header() {
  const { scrollTo, pause, resume, reducedMotion } = useSmoothScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [inHero, setInHero] = useState(true);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const track = document.getElementById("hero-track");
      if (!track) return;
      const rect = track.getBoundingClientRect();
      setInHero(rect.bottom > window.innerHeight * 0.6);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      pause();
      document.body.style.overflow = "hidden";
    } else {
      resume();
      document.body.style.overflow = "";
    }
    return () => {
      resume();
      document.body.style.overflow = "";
    };
  }, [menuOpen, pause, resume]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleNav = (href: string) => {
    setMenuOpen(false);
    setTimeout(() => scrollTo(href), 120);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-[18px] md:px-8 pt-[18px] md:pt-[26px] flex items-center pointer-events-none">
        <a
          href="#hero-track"
          onClick={(e) => {
            e.preventDefault();
            scrollTo(0);
          }}
          className="pointer-events-auto flex items-center gap-[9px] text-[19px] font-semibold tracking-[0.09em] text-ink no-underline"
        >
          <svg
            viewBox="0 0 22 18"
            className="w-[22px] h-[18px] fill-ink"
            aria-hidden="true"
          >
            <path d="M11 0l11 18h-6.2L11 9.6 6.2 18H0z" />
          </svg>
          <span>{PROFILE.name}</span>
        </a>

        {/* Pager arrows only visible in hero on desktop */}
        {inHero && (
          <div
            className="hidden md:flex ml-7 -mt-[26px] pointer-events-auto"
            aria-label="Scroll hero step"
          >
            <button
              type="button"
              onClick={() => scrollTo(Math.max(0, window.scrollY - window.innerHeight * 0.9))}
              aria-label="Scroll up"
              className="grid place-items-center w-[44px] h-[50px] border border-line border-t-0 text-[11px] font-mono text-mid hover:text-ink transition-colors bg-transparent"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollTo(window.scrollY + window.innerHeight * 0.9)}
              aria-label="Scroll down"
              className="grid place-items-center w-[44px] h-[50px] border border-line border-t-0 -ml-px text-[11px] font-mono text-mid hover:text-ink transition-colors bg-transparent"
            >
              →
            </button>
          </div>
        )}

        <nav className="ml-auto flex items-center gap-[7px] pointer-events-auto" aria-label="Primary actions">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#contact");
            }}
            className="pill-btn"
          >
            <span className="w-[6px] h-[6px] rounded-full bg-current" aria-hidden="true" />
            <span>{inHero ? "LET'S TALK" : "HIRE ME"}</span>
          </a>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="fullscreen-menu"
            className="pill-btn"
          >
            <span>{menuOpen ? "CLOSE" : "MENU"}</span>
            <span
              className="block w-[13px] h-[7px] border-t border-b border-current"
              aria-hidden="true"
            />
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { clipPath: "circle(0% at calc(100% - 60px) 42px)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { clipPath: "circle(150% at calc(100% - 60px) 42px)" }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { clipPath: "circle(0% at calc(100% - 60px) 42px)" }
            }
            transition={{ duration: reducedMotion ? 0.2 : 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 h-[100dvh] w-screen overflow-y-auto z-40 bg-bg flex flex-col justify-center px-[18px] md:px-12 pt-20 pb-8"
          >
            <nav className="max-w-[1200px] w-full mx-auto my-auto" aria-label="Menu sections">
              <ul className="list-none">
                {NAV_ITEMS.map((item, idx) => (
                  <li key={item.href} className="border-t border-line last:border-b">
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.href);
                      }}
                      className="group flex items-baseline justify-between py-2.5 md:py-4 text-[clamp(26px,min(5vw,7.2vh),64px)] font-normal tracking-[-0.045em] leading-[1.05] text-ink hover:text-mid transition-colors no-underline"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-mid group-hover:text-ink transition-colors">
                        0{idx + 1}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
