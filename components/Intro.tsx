"use client";

import React, { useEffect, useRef } from "react";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface Particle {
  x: number;
  y: number;
  l: number;
  sx: number;
  sy: number;
  d: number;
  ph: number;
}

const NAME = "RITIK RAJ";
const FINAL = "PORTFOLIO";
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function Intro() {
  const { reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const dot = dotRef.current;
    const word = wordRef.current;
    if (!section || !canvas || !dot || !word) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 1;
    let H = 1;
    let dpr = 1;
    let parts: Particle[] = [];
    const stars: [number, number, number][] = [];
    for (let i = 0; i < 700; i++) {
      stars.push([Math.random(), Math.random(), Math.random() * 0.7 + 0.3]);
    }

    let t0 = 0;
    let go = false;
    let isVisible = true;
    let mx = -1e4;
    let my = -1e4;
    let rafId = 0;
    const timers: number[] = [];
    const intervals: number[] = [];

    const setWord = (text: string) => {
      word.innerHTML = [...text]
        .map((c) => `<span>${c === " " ? "&nbsp;" : c}</span>`)
        .join("");
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = section.clientWidth;
      H = section.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const buildTargets = (img: HTMLImageElement | null): [number, number, number][] => {
      const w = 220;
      const h = 280;
      const o = document.createElement("canvas");
      o.width = w;
      o.height = h;
      const g = o.getContext("2d");
      if (!g) return [];
      const pts: [number, number, number][] = [];
      try {
        if (img) {
          const r = Math.max(w / img.width, h / img.height);
          g.drawImage(
            img,
            (w - img.width * r) / 2,
            (h - img.height * r) / 3,
            img.width * r,
            img.height * r
          );
        } else {
          g.fillStyle = "#fff";
          g.font = '800 210px "Inter Tight", sans-serif';
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText("RR", w / 2, h / 2 + 8);
        }
        const d = g.getImageData(0, 0, w, h).data;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const k = (y * w + x) * 4;
            const l = ((d[k] + d[k + 1] + d[k + 2]) / 765) * (d[k + 3] / 255);
            if (Math.random() < l * l * 0.6) {
              pts.push([x / w, y / h, l]);
            }
          }
        }
      } catch {
        return img ? buildTargets(null) : [];
      }
      return pts;
    };

    const buildParticles = (img: HTMLImageElement | null) => {
      parts = buildTargets(img).map(([x, y, l]) => ({
        x,
        y,
        l,
        sx: Math.random(),
        sy: Math.random() * 1.4 - 0.2,
        d: Math.random() * 0.45,
        ph: Math.random() * 6.28,
      }));
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => buildParticles(img);
    img.onerror = () => buildParticles(null);
    img.src = "/portrait.jpg";

    const onPointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    section.addEventListener("pointermove", onPointerMove);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    io.observe(section);

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      if (!go || !isVisible) return;

      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);

      const sa = Math.min(1, Math.max(0, (t - 0.2) / 1.2));
      ctx.fillStyle = "#fff";
      for (const [x, y, b] of stars) {
        ctx.globalAlpha = sa * b * (0.35 + 0.35 * Math.sin(t * 1.3 + x * 40));
        ctx.fillRect(x * W, y * H, 1.2, 1.2);
      }

      const ph = reducedMotion ? 1 : Math.min(1, Math.max(0, t / 2.6));
      const e = 1 - Math.pow(1 - ph, 3);
      const phH = H * 0.64;
      const pw = (phH * 220) / 280;
      const ox = W / 2 - pw / 2;
      const oy = H * 0.1;

      for (const p of parts) {
        const k = Math.min(1, Math.max(0, (e - p.d) / (1 - p.d)));
        let x = p.sx * W * (1 - k) + (ox + p.x * pw) * k;
        let y = p.sy * H * (1 - k) + (oy + p.y * phH) * k;
        if (!reducedMotion) {
          x += Math.sin(t * 1.4 + p.ph) * (1 - k * 0.8) * 3;
          y += Math.cos(t * 1.2 + p.ph) * (1 - k * 0.8) * 3;
          const dx = x - mx;
          const dy = y - my;
          const dd = dx * dx + dy * dy;
          if (dd < 6400) {
            const f = (80 - Math.sqrt(dd)) * 0.35;
            const a = Math.atan2(dy, dx);
            x += Math.cos(a) * f;
            y += Math.sin(a) * f;
          }
        }
        ctx.globalAlpha = (0.25 + 0.75 * p.l) * Math.min(1, k * 1.6 + 0.25);
        ctx.fillRect(x, y, 1.6, 1.6);
      }
      ctx.globalAlpha = 1;
    };
    rafId = requestAnimationFrame(frame);

    const startParticles = () => {
      go = true;
      t0 = performance.now();
    };

    if (reducedMotion) {
      setWord(FINAL);
      Array.from(word.children).forEach((s) => s.classList.add("on"));
      section.classList.add("dock");
      startParticles();
    } else {
      setWord(NAME);
      timers.push(window.setTimeout(() => dot.classList.add("on"), 300));
      timers.push(
        window.setTimeout(() => {
          dot.classList.add("off");
          Array.from(word.children).forEach((s, i) => {
            timers.push(window.setTimeout(() => s.classList.add("on"), i * 110));
          });
        }, 1500)
      );
      timers.push(
        window.setTimeout(() => {
          Array.from(word.children).forEach((s, i) => {
            const end = performance.now() + 300 + i * 90;
            const iv = window.setInterval(() => {
              if (performance.now() >= end) {
                s.textContent = FINAL[i];
                clearInterval(iv);
              } else {
                s.textContent = ALPHA[(Math.random() * 26) | 0];
              }
            }, 45);
            intervals.push(iv);
          });
        }, 3300)
      );
      timers.push(window.setTimeout(() => section.classList.add("dock"), 4600));
      timers.push(window.setTimeout(startParticles, 4900));
    }

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      timers.forEach((id) => clearTimeout(id));
      intervals.forEach((id) => clearInterval(id));
      window.removeEventListener("resize", resize);
      section.removeEventListener("pointermove", onPointerMove);
    };
  }, [reducedMotion]);

  return (
    <section
      id="intro-sequence"
      ref={sectionRef}
      className="intro-section"
      aria-label="Intro"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block pointer-events-none"
        aria-hidden="true"
      />
      <div ref={dotRef} className="intro-dot" aria-hidden="true" />
      <div ref={wordRef} className="intro-word" aria-label="Portfolio" />
      <div className="intro-sub">
        Full Stack <i>Developer</i>
      </div>
    </section>
  );
}
