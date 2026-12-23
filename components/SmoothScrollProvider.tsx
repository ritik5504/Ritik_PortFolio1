"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollContextValue {
  scrollYRef: React.MutableRefObject<number>;
  heroProgressRef: React.MutableRefObject<number>;
  scrollTo: (target: string | number) => void;
  pause: () => void;
  resume: () => void;
  reducedMotion: boolean;
}

const ScrollContext = createContext<ScrollContextValue>({
  scrollYRef: { current: 0 },
  heroProgressRef: { current: 0 },
  scrollTo: () => {},
  pause: () => {},
  resume: () => {},
  reducedMotion: false,
});

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const scrollYRef = useRef(0);
  const heroProgressRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);

    if (mq.matches) {
      const onScroll = () => {
        scrollYRef.current = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBarRef.current && max > 0) {
          progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
        }
        ScrollTrigger.update();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        mq.removeEventListener("change", onChange);
        window.removeEventListener("scroll", onScroll);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      scrollYRef.current = scroll;
      const track = document.getElementById("hero-track");
      if (track) {
        const denom = Math.max(1, track.offsetHeight - window.innerHeight);
        heroProgressRef.current = Math.min(1, Math.max(0, scroll / denom));
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBarRef.current && max > 0) {
        progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, scroll / max))})`;
      }
      ScrollTrigger.update();
    });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger after fonts load
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    return () => {
      mq.removeEventListener("change", onChange);
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = (target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
    } else {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: "auto" });
    }
  };

  const pause = () => lenisRef.current?.stop();
  const resume = () => lenisRef.current?.start();

  return (
    <ScrollContext.Provider
      value={{
        scrollYRef,
        heroProgressRef,
        scrollTo,
        pause,
        resume,
        reducedMotion,
      }}
    >
      {/* Persistent top scroll-progress hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[1px] bg-line z-[60] pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-ink origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      {children}
    </ScrollContext.Provider>
  );
}
