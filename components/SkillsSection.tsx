"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  CORE_CONCEPTS,
  PROJECTS,
  TECH_CATEGORIES,
  TECH_ITEMS,
  type TechCategory,
  type TechItem,
} from "@/data/profile";
import { clamp, ease, easeOut, mix, span } from "@/lib/math";
import { useSmoothScroll } from "./SmoothScrollProvider";

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT_SHADER = `
uniform sampler2D map;
uniform float colorMix;
uniform float dim;
uniform float hover;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

  // Rounded square SDF (radius ~20/96)
  vec2 q = abs(uv - 0.5) - 0.5 + 0.20;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.20;
  float px = fwidth(d);
  float alpha = 1.0 - smoothstep(-px, px, d);
  if (alpha < 0.01) discard;

  vec4 tex = texture2D(map, uv);

  // Glass base rgba(244,241,234,0.04)
  vec3 base = vec3(0.957, 0.945, 0.918) * (0.04 + hover * 0.05);
  float topGlow = smoothstep(0.65, 1.0, uv.y) * 0.05;
  base += vec3(topGlow);

  // 1px hairline border
  float border = smoothstep(-0.022 - px, -0.008, d);
  vec3 borderCol = mix(vec3(0.957, 0.945, 0.918) * 0.22, vec3(0.957, 0.945, 0.918) * 0.75, hover);

  // Monochrome vs brand logo mix
  float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
  vec3 mono = vec3(0.957, 0.945, 0.918) * 0.75 * (0.35 + 0.65 * lum);
  vec3 logoCol = mix(mono, tex.rgb, colorMix);

  vec3 col = mix(base, logoCol, tex.a);
  col = mix(col, borderCol, border);
  col *= dim;

  gl_FragColor = vec4(col, alpha * mix(0.35, 1.0, dim));
}
`;

function createGlyphCanvas(item: TechItem): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.clearRect(0, 0, size, size);
  const label = item.glyph || item.name.slice(0, 3).toUpperCase();
  ctx.fillStyle = item.color || "#f4f1ea";
  ctx.font = `500 ${label.length > 3 ? 52 : 64}px "IBM Plex Mono", monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, size / 2, size / 2);
  return c;
}

function rasterizeLogo(item: TechItem): Promise<THREE.CanvasTexture> {
  return new Promise((resolve) => {
    const canvas = createGlyphCanvas(item);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;

    if (!item.hasLogo) {
      resolve(tex);
      return;
    }

    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve(tex);
      }
    };

    // 3s timeout fallback to glyph tile
    const timer = window.setTimeout(done, 3000);

    const img = new Image();
    img.onload = () => {
      window.clearTimeout(timer);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const pad = 56;
        const drawSize = canvas.width - pad * 2;
        const ratio = img.width && img.height ? img.width / img.height : 1;
        let dw = drawSize;
        let dh = drawSize;
        if (ratio > 1) dh = drawSize / ratio;
        else dw = drawSize * ratio;
        ctx.drawImage(
          img,
          (canvas.width - dw) / 2,
          (canvas.height - dh) / 2,
          dw,
          dh
        );
        tex.needsUpdate = true;
      }
      done();
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      done();
    };
    img.src = `/logos/${item.slug}.svg`;
  });
}

export function SkillsSection() {
  const { reducedMotion, scrollTo } = useSmoothScroll();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  const [useFallback, setUseFallback] = useState(false);
  const [texturesReady, setTexturesReady] = useState(false);
  const [activeCategory, setActiveCategory] = useState<TechCategory>("Languages");
  const [activeCatIndex, setActiveCatIndex] = useState(0);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [showFinalGrid, setShowFinalGrid] = useState(false);
  const showFinalGridRef = useRef(false);

  const grouped = useMemo(() => {
    return TECH_CATEGORIES.map((cat) => ({
      category: cat,
      items: TECH_ITEMS.filter((t) => t.category === cat),
    }));
  }, []);

  const selectedItem = useMemo(
    () => TECH_ITEMS.find((t) => t.slug === selectedSlug) || null,
    [selectedSlug]
  );

  const selectedProjects = useMemo(() => {
    if (!selectedItem) return [];
    return PROJECTS.filter((p) => selectedItem.projects.includes(p.id));
  }, [selectedItem]);

  useEffect(() => {
    const checkFallback = () => {
      const small = window.innerWidth < 760;
      let webglOk = true;
      try {
        const test = document.createElement("canvas");
        webglOk = !!(
          window.WebGLRenderingContext &&
          (test.getContext("webgl") || test.getContext("experimental-webgl"))
        );
      } catch {
        webglOk = false;
      }
      setUseFallback(reducedMotion || small || !webglOk);
    };
    checkFallback();
    window.addEventListener("resize", checkFallback);
    return () => window.removeEventListener("resize", checkFallback);
  }, [reducedMotion]);

  useEffect(() => {
    if (useFallback) return;

    const canvas = canvasRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!canvas || !track || !stage) return;

    let cancelled = false;
    let cleanupFn: (() => void) | null = null;

    Promise.all(TECH_ITEMS.map((item) => rasterizeLogo(item))).then(
      (textures) => {
        if (cancelled) {
          textures.forEach((t) => t.dispose());
          return;
        }

        setTexturesReady(true);

        const renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setClearColor(0, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
        camera.position.set(0, 0, 14);

        const group = new THREE.Group();
        scene.add(group);

        const sharedGeo = new THREE.PlaneGeometry(1.12, 1.12, 1, 1);

        const tiles = TECH_ITEMS.map((item, i) => {
          const tex = textures[i];
          const mat = new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER,
            transparent: true,
            side: THREE.DoubleSide,
            uniforms: {
              map: { value: tex },
              colorMix: { value: 0 },
              dim: { value: 1 },
              hover: { value: 0 },
            },
          });
          const mesh = new THREE.Mesh(sharedGeo, mat);
          group.add(mesh);
          return {
            i,
            item,
            tex,
            mat,
            mesh,
            phase: i * 0.71,
          };
        });

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2(-10, -10);
        let pointerScreen = { x: 0, y: 0 };
        let parallax = { x: 0, y: 0 };
        let hoveredIdx = -1;

        let W = 1;
        let H = 1;
        let helixRadius = 3.2;

        const resize = () => {
          W = window.innerWidth;
          H = window.innerHeight;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          renderer.setSize(W, H, false);
          camera.aspect = W / H;
          camera.updateProjectionMatrix();

          // Helix radius <= 38% of viewport width in world space
          const tanH = Math.tan((camera.fov * Math.PI) / 360);
          const worldW = 2 * 14 * tanH * (W / H);
          helixRadius = Math.min(4.2, worldW * 0.34);
        };
        resize();
        window.addEventListener("resize", resize);

        let targetP = 0;
        let p = 0;
        let isVisible = false;
        let rafId = 0;
        let lastCatIdx = 0;

        const readProgress = () => {
          const rect = track.getBoundingClientRect();
          const denom = Math.max(1, track.offsetHeight - window.innerHeight);
          targetP = clamp(-rect.top / denom, 0, 1);
        };
        window.addEventListener("scroll", readProgress, { passive: true });
        readProgress();

        const io = new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? false;
            canvas.style.visibility = isVisible ? "visible" : "hidden";
            if (!isVisible && pillRef.current) {
              pillRef.current.style.opacity = "0";
            }
          },
          { threshold: 0 }
        );
        io.observe(track);

        const onPointerMove = (e: PointerEvent) => {
          pointer.x = (e.clientX / W) * 2 - 1;
          pointer.y = -(e.clientY / H) * 2 + 1;
          pointerScreen = { x: e.clientX, y: e.clientY };
          parallax.x = (e.clientX / W - 0.5) * 2;
          parallax.y = (e.clientY / H - 0.5) * 2;
        };

        const onClick = () => {
          if (hoveredIdx >= 0) {
            const slug = tiles[hoveredIdx].item.slug;
            setSelectedSlug((prev) => (prev === slug ? null : slug));
          }
        };

        stage.addEventListener("pointermove", onPointerMove);
        stage.addEventListener("click", onClick);

        const total = tiles.length;

        const loop = (now: number) => {
          if (isVisible) {
            p += (targetP - p) * 0.085;
            if (Math.abs(targetP - p) < 0.0001) p = targetP;

            // Stage 1: 0–0.30 ARRIVE, hold 0.30–0.36
            const arrive = easeOut(span(p, 0, 0.3));

            // Stage 2: 0.36–0.78 CATEGORIES (6 equal blocks, 70% dwell / 30% transition)
            const catPhase = span(p, 0.36, 0.78);
            const rawCat = catPhase * TECH_CATEGORIES.length;
            const catIdx = Math.min(TECH_CATEGORIES.length - 1, Math.floor(rawCat));
            if (catIdx !== lastCatIdx) {
              lastCatIdx = catIdx;
              setActiveCatIndex(catIdx);
              setActiveCategory(TECH_CATEGORIES[catIdx]);
            }
            const currentCat = TECH_CATEGORIES[catIdx];

            // Stage 3: 0.78–0.94 SETTLE, 0.94–1.0 HOLD
            const settle = ease(span(p, 0.78, 0.94));
            const shouldShowGrid = p >= 0.88;
            if (shouldShowGrid !== showFinalGridRef.current) {
              showFinalGridRef.current = shouldShowGrid;
              setShowFinalGrid(shouldShowGrid);
            }

            // Cursor parallax up to 6 deg
            const targetRotX = parallax.y * 0.08 * (1 - settle);
            const targetRotY = parallax.x * 0.08 * (1 - settle);
            group.rotation.x += (targetRotX - group.rotation.x) * 0.06;
            group.rotation.y += (targetRotY - group.rotation.y) * 0.06;

            // Raycast hover
            raycaster.setFromCamera(pointer, camera);
            const hits = raycaster.intersectObjects(tiles.map((t) => t.mesh));
            hoveredIdx =
              hits.length > 0
                ? tiles.findIndex((t) => t.mesh === hits[0].object)
                : -1;

            const pill = pillRef.current;
            if (pill) {
              if (hoveredIdx >= 0 && !showFinalGridRef.current) {
                pill.style.opacity = "1";
                pill.textContent = tiles[hoveredIdx].item.name;
                pill.style.transform = `translate(${pointerScreen.x + 14}px, ${pointerScreen.y + 14}px)`;
                stage.style.cursor = "pointer";
              } else {
                pill.style.opacity = "0";
                stage.style.cursor = "default";
              }
            }

            const time = now * 0.001;
            const inSpot = p >= 0.36 && p < 0.78;

            for (let i = 0; i < total; i++) {
              const t = tiles[i];
              // Space along helix by arc length
              const norm = i / total;
              const angle =
                norm * Math.PI * 3.8 + p * Math.PI * 1.8 * (1 - settle);
              const r = mix(helixRadius * 1.8, helixRadius, arrive);
              const hx = Math.cos(angle) * r;
              const hy =
                mix(-3.8, 3.8, norm) + Math.sin(time * 1.2 + t.phase) * 0.05;
              const hz = Math.sin(angle) * r - mix(12, 0.5, arrive);

              const isActiveCat = t.item.category === currentCat;
              const spotPush = inSpot ? (isActiveCat ? 1.8 : -1.2) : 0;

              // Final grid pose (hidden smoothly as DOM grid takes over at 0.88)
              const gc = i % 6;
              const gr = Math.floor(i / 6);
              const gx = (gc - 2.5) * 1.5;
              const gy = (2 - gr) * 1.35;

              const tx = mix(hx, gx, settle);
              const ty = mix(hy, gy, settle);
              let tz = mix(hz + spotPush, 0, settle);

              const isHov = hoveredIdx === i;
              t.mat.uniforms.hover.value +=
                ((isHov ? 1 : 0) - t.mat.uniforms.hover.value) * 0.16;

              const targetColor = isHov
                ? 1
                : inSpot
                ? isActiveCat
                  ? 1
                  : 0
                : settle > 0.4
                ? 1
                : 0;
              t.mat.uniforms.colorMix.value +=
                (targetColor - t.mat.uniforms.colorMix.value) * 0.12;

              // Back-facing tiles dimmed to 35% opacity
              const backDim = hz < -1.0 && !inSpot ? 0.35 : 1.0;
              const targetDim = isHov
                ? 1
                : hoveredIdx >= 0
                ? 0.4
                : inSpot
                ? isActiveCat
                  ? 1
                  : 0.35
                : backDim;
              t.mat.uniforms.dim.value +=
                (targetDim - t.mat.uniforms.dim.value) * 0.12;

              if (isHov) tz += 0.6;
              const scale = 1 + t.mat.uniforms.hover.value * 0.12;
              t.mesh.position.set(tx, ty, tz);
              t.mesh.scale.set(scale, scale, 1);

              const ry = mix(-angle + Math.PI / 2, 0, settle);
              t.mesh.rotation.set(0, ry, 0);
              t.mesh.visible = !showFinalGridRef.current;
            }

            renderer.render(scene, camera);
          }
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);

        cleanupFn = () => {
          cancelAnimationFrame(rafId);
          io.disconnect();
          window.removeEventListener("resize", resize);
          window.removeEventListener("scroll", readProgress);
          stage.removeEventListener("pointermove", onPointerMove);
          stage.removeEventListener("click", onClick);
          tiles.forEach((t) => {
            t.tex.dispose();
            t.mat.dispose();
          });
          sharedGeo.dispose();
          renderer.dispose();
        };
      }
    );

    return () => {
      cancelled = true;
      cleanupFn?.();
    };
  }, [useFallback]);

  return (
    <section
      id="skills"
      ref={trackRef}
      className={
        useFallback
          ? "relative border-t border-line bg-bg py-20 overflow-hidden"
          : "relative h-[420vh] border-t border-line bg-bg"
      }
      aria-label="Tech stack — The Orbit"
    >
      {useFallback ? (
        <div className="relative z-10 max-w-[1320px] mx-auto px-[18px] md:px-8">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-4">
            Tech Stack — The Orbit
          </p>
          <h2 className="section-heading mb-14">Technologies & Tools</h2>

          <div className="grid gap-10">
            {grouped.map(({ category, items }) => (
              <div key={category} className="border-t border-line pt-6">
                <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-mid mb-6">
                  {category}
                </h3>
                <div className="flex flex-wrap gap-5">
                  {items.map((item) => {
                    const active = selectedSlug === item.slug;
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() =>
                          setSelectedSlug((prev) =>
                            prev === item.slug ? null : item.slug
                          )
                        }
                        className={`flex flex-col items-center gap-2 group bg-transparent border-0 cursor-pointer transition-transform duration-200 hover:-translate-y-1.5 ${
                          selectedSlug && !active ? "opacity-45" : "opacity-100"
                        }`}
                      >
                        <div
                          className={`w-[96px] h-[96px] rounded-[20px] border flex items-center justify-center bg-[rgba(244,241,234,0.04)] transition-transform duration-200 group-hover:scale-110 ${
                            active
                              ? "border-ink"
                              : "border-line group-hover:border-ink/60"
                          }`}
                        >
                          {item.hasLogo ? (
                            <img
                              src={`/logos/${item.slug}.svg`}
                              alt={item.name}
                              className="w-12 h-12 object-contain"
                              loading="lazy"
                            />
                          ) : (
                            <span className="font-mono text-[14px] font-medium text-ink">
                              {item.glyph || item.name.slice(0, 3).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-mid group-hover:text-ink">
                          {item.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Core Concepts as text only */}
            <div className="border-t border-line pt-6">
              <h3 className="font-mono text-[12px] uppercase tracking-[0.08em] text-mid mb-4">
                Core Concepts
              </h3>
              <p className="text-[16px] text-ink/90">
                {CORE_CONCEPTS.join(" · ")}
              </p>
            </div>
          </div>

          {selectedItem && (
            <div className="mt-10 pt-6 border-t border-line font-mono text-[12.5px] text-ink">
              {selectedProjects.length > 0 ? (
                <>
                  Used in{" "}
                  {selectedProjects.map((proj, idx) => (
                    <React.Fragment key={proj.id}>
                      {idx > 0 && ", "}
                      <a
                        href={`#${proj.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollTo(`#${proj.id}`);
                        }}
                        className="underline underline-offset-4 hover:text-mid"
                      >
                        {proj.title}
                      </a>
                    </React.Fragment>
                  ))}
                </>
              ) : (
                `${selectedItem.name} — Core skill / tooling`
              )}
            </div>
          )}
        </div>
      ) : (
        <div
          ref={stageRef}
          className="sticky top-0 h-[100svh] overflow-hidden flex items-center"
        >
          {/* Quiet skeleton row while textures rasterize */}
          {!texturesReady && (
            <div className="absolute inset-0 z-20 flex items-center justify-center gap-4 px-8">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-[96px] h-[96px] rounded-[20px] border border-line bg-[rgba(244,241,234,0.04)] animate-pulse"
                />
              ))}
            </div>
          )}

          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block z-10"
            aria-hidden="true"
          />

          {/* Left-side active category title (Inter Tight, 6vw) */}
          {!showFinalGrid && (
            <div className="relative z-20 pointer-events-none px-8">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-mid mb-2">
                The Orbit
              </p>
              <h2 className="font-normal text-[6vw] tracking-[-0.045em] leading-[1.02] text-ink">
                {activeCategory}
              </h2>
            </div>
          )}

          {/* Right-edge thin progress rail with 6 category ticks */}
          {!showFinalGrid && (
            <aside
              aria-hidden="true"
              className="hidden lg:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 flex-col gap-3 border-r border-line pr-4 py-2 pointer-events-none"
            >
              {TECH_CATEGORIES.map((cat, idx) => (
                <div
                  key={cat}
                  className={`font-mono text-[10px] uppercase tracking-[0.08em] text-right transition-colors ${
                    idx === activeCatIndex ? "text-ink" : "text-mid/50"
                  }`}
                >
                  {cat}
                </div>
              ))}
            </aside>
          )}

          {/* Final tidy grouped grid (SETTLE -> HOLD) */}
          {showFinalGrid && (
            <div className="relative z-20 w-full max-w-[1320px] mx-auto px-8 py-16 max-h-[90svh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                {grouped.map(({ category, items }) => (
                  <div key={category} className="border-t border-line pt-4">
                    <h3 className="font-mono text-[11px] uppercase tracking-[0.08em] text-mid mb-4">
                      {category}
                    </h3>
                    <div className="flex flex-wrap gap-3.5">
                      {items.map((item) => {
                        const active = selectedSlug === item.slug;
                        return (
                          <button
                            key={item.slug}
                            type="button"
                            onClick={() =>
                              setSelectedSlug((prev) =>
                                prev === item.slug ? null : item.slug
                              )
                            }
                            className={`flex flex-col items-center gap-1.5 group bg-transparent border-0 cursor-pointer transition-transform duration-200 hover:-translate-y-3.5 ${
                              selectedSlug && !active ? "opacity-45" : "opacity-100"
                            }`}
                          >
                            <div
                              className={`w-[72px] h-[72px] rounded-[16px] border flex items-center justify-center bg-[rgba(244,241,234,0.04)] transition-transform duration-200 group-hover:scale-[1.12] ${
                                active
                                  ? "border-ink"
                                  : "border-line group-hover:border-ink/60"
                              }`}
                            >
                              {item.hasLogo ? (
                                <img
                                  src={`/logos/${item.slug}.svg`}
                                  alt={item.name}
                                  className="w-9 h-9 object-contain"
                                />
                              ) : (
                                <span className="font-mono text-[12px] font-medium text-ink">
                                  {item.glyph || item.name.slice(0, 3).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[10.5px] text-mid group-hover:text-ink">
                              {item.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-[11px] text-mid">
                  Core Concepts: <span className="text-ink">{CORE_CONCEPTS.join(" · ")}</span>
                </p>
              </div>
            </div>
          )}

          {/* Selected tech project link line */}
          {selectedItem && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 bg-bg/90 border border-line px-5 py-2.5 rounded-full font-mono text-[12px] text-ink backdrop-blur-sm">
              {selectedProjects.length > 0 ? (
                <>
                  {selectedItem.name} — Used in{" "}
                  {selectedProjects.map((proj, idx) => (
                    <React.Fragment key={proj.id}>
                      {idx > 0 && ", "}
                      <a
                        href={`#${proj.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollTo(`#${proj.id}`);
                        }}
                        className="underline underline-offset-4 hover:text-mid"
                      >
                        {proj.title}
                      </a>
                    </React.Fragment>
                  ))}
                </>
              ) : (
                `${selectedItem.name} — Core skill / tooling`
              )}
            </div>
          )}

          <div ref={pillRef} className="hero-name-pill" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}
