"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { HERO_CLIPS, PROFILE } from "@/data/profile";
import { clamp, mix, ease, easeOut, span } from "@/lib/math";
import { useSmoothScroll } from "./SmoothScrollProvider";

interface CardData {
  i: number;
  title: string;
  projectId: string;
  v: HTMLVideoElement;
  tex: THREE.VideoTexture;
  geo: THREE.PlaneGeometry;
  mat: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  rect: {
    x: number;
    y: number;
    w: number;
    h: number;
    vw: number;
    vh: number;
    c: number;
    r: number;
  } | null;
}

const VERTEX_SHADER = `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FRAGMENT_SHADER = `uniform sampler2D map;uniform vec2 cover;uniform float aspect,ready,radius;varying vec2 vUv;
void main(){
  vec2 q=(abs(vUv-.5)-.5)*vec2(aspect,1.)+radius;
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
  float px=fwidth(d),a=1.-smoothstep(-px,px,d);
  if(a<.01)discard;
  vec2 uv=vUv;if(!gl_FrontFacing)uv.x=1.-uv.x;
  vec3 c=mix(vec3(.075),texture2D(map,(uv-.5)*cover+.5).rgb,ready);
  float edge=smoothstep(-.012-px,-.012,d);
  gl_FragColor=vec4(mix(c,vec3(1.),edge*.1),a);
}`;

const SAMPLES = 1200;
const PH0 = -1.5;
const PH1 = Math.PI * 2 + 1.35;
const CARD_W = 2.1;
const CARD_H = 1.32;
const GAP = 0.03;
const STEP = CARD_W + GAP;
const NX = 28;
const NY = 3;
const GZ = 8;
const FOV = 35;
const RIB_A = 0.14;
const RIB_B = 0.63;

export function Hero() {
  const { heroProgressRef, scrollTo, reducedMotion } = useSmoothScroll();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const crossRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const namePillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!canvas || !stage || !track) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);

    // Build path
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const ph = mix(PH0, PH1, t);
      const cs = Math.cos(ph);
      const u = 2 * t - 1;
      const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
      const edge =
        0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
      pts.push(
        new THREE.Vector3(
          edge * Math.sin(ph) * depth * 0.561,
          0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
          -depth
        )
      );
    }
    const path = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    path.arcLengthDivisions = 1500;
    const PATH_L = path.getLength();
    const pathP: THREE.Vector3[] = [];
    const pathT: THREE.Vector3[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES;
      pathP.push(path.getPointAt(u));
      pathT.push(path.getTangentAt(u));
    }

    const at = (s: number, op: THREE.Vector3, ot: THREE.Vector3) => {
      const f = clamp(s / PATH_L) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const k = f - i;
      op.lerpVectors(pathP[i], pathP[i + 1], k);
      ot.lerpVectors(pathT[i], pathT[i + 1], k).normalize();
    };

    // Create video cards (preload first 3, load rest on idle)
    const cards: CardData[] = HERO_CLIPS.map((clip, i) => {
      const v = document.createElement("video");
      v.crossOrigin = "anonymous";
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.preload = i < 3 ? "auto" : "none";
      v.src = clip.src;

      let triedFallback = false;
      v.addEventListener("error", () => {
        if (!triedFallback) {
          triedFallback = true;
          v.src = clip.fallbackSrc;
          v.load();
        }
      });

      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;

      const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          map: { value: tex },
          cover: { value: new THREE.Vector2(1, 1) },
          aspect: { value: CARD_W / CARD_H },
          ready: { value: 0 },
          radius: { value: 0.018 },
        },
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);

      v.addEventListener("loadeddata", () => {
        if (v.videoWidth > 0 && v.videoHeight > 0) {
          const va = v.videoWidth / v.videoHeight;
          const ca = CARD_W / CARD_H;
          mat.uniforms.cover.value.set(va > ca ? ca / va : 1, va > ca ? 1 : va / ca);
          mat.uniforms.ready.value = 1;
        }
      });

      return {
        i,
        title: clip.title,
        projectId: clip.projectId,
        v,
        tex,
        geo,
        mat,
        mesh,
        rect: null,
      };
    });

    // Load remaining videos when idle
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = win.requestIdleCallback
      ? win.requestIdleCallback(() => {
          cards.slice(3).forEach((c) => {
            c.v.preload = "auto";
            c.v.load();
          });
        })
      : window.setTimeout(() => {
          cards.slice(3).forEach((c) => {
            c.v.preload = "auto";
            c.v.load();
          });
        }, 800);

    let W = 1;
    let H = 1;
    let asp = 1;
    const cols = 2;
    const rows = 2;
    let tanH = 0.3153;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      asp = W / H;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H, false);
      camera.aspect = asp;
      camera.fov =
        asp < 16 / 9 ? (Math.atan(0.561 / asp) * 360) / Math.PI : FOV;
      camera.updateProjectionMatrix();
      tanH = Math.tan((camera.fov * Math.PI) / 360);
    };
    window.addEventListener("resize", resize);
    resize();

    const grid = (i: number) => {
      const vh = 2 * GZ * tanH;
      const vw = vh * asp;
      const gw = vw * (asp < 0.9 ? 0.88 : 0.56);
      const gap = gw * 0.017;
      const cw = (gw - gap * (cols - 1)) / cols;
      const ch = cw / (CARD_W / CARD_H);
      const gh = ch * rows + gap * 1.6 * (rows - 1);
      const c = i % cols;
      const r = Math.floor(i / cols);
      return {
        x: -gw / 2 + cw / 2 + c * (cw + gap),
        y: gh / 2 - ch / 2 - r * (ch + gap * 1.6),
        w: cw,
        h: ch,
        vw,
        vh,
        c,
        r,
      };
    };

    const op = new THREE.Vector3();
    const ot = new THREE.Vector3();
    const up = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const vp = new THREE.Vector3();

    const poseRibbon = (c: CardData, head: number) => {
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const centre = head - c.i * STEP;
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const lu = ix / NX - 0.5;
          const lv = 0.5 - iy / NY;
          at(centre + lu * CARD_W, op, ot);
          up.copy(Y).addScaledVector(ot, -Y.dot(ot)).normalize();
          vp.copy(op).addScaledVector(up, lv * CARD_H);
          pos.setXYZ(k, vp.x, vp.y, vp.z);
        }
      }
      pos.needsUpdate = true;
    };

    const poseGrid = (c: CardData, q: number) => {
      const g = grid(c.i);
      const pos = c.geo.attributes.position as THREE.BufferAttribute;
      const dx = g.c === 0 ? -1 : 1;
      const dy = g.r === 0 ? 1 : -1;
      const ox = dx * g.vw * 0.62 * (1 - q);
      const oy = dy * g.vh * 0.5 * (1 - q);
      const tilt = (g.c === 0 ? -1 : 1) * 0.22 * (1 - q) * dy;
      const cs = Math.cos(tilt);
      const sn = Math.sin(tilt);
      for (let iy = 0; iy <= NY; iy++) {
        for (let ix = 0; ix <= NX; ix++) {
          const k = iy * (NX + 1) + ix;
          const x = (ix / NX - 0.5) * g.w;
          const y = (0.5 - iy / NY) * g.h;
          pos.setXYZ(
            k,
            g.x + ox + x * cs - y * sn,
            g.y + oy + x * sn + y * cs,
            -GZ - (1 - q) * 0.6 * Math.sin((ix / NX) * Math.PI)
          );
        }
      }
      pos.needsUpdate = true;
      c.rect = g;
    };

    let p = heroProgressRef.current;
    let isVisible = true;
    let hoveredCard: CardData | null = null;
    let rafId = 0;

    // Pause render loop & videos when hero is off-screen
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (!isVisible) {
          cards.forEach((c) => {
            if (!c.v.paused) c.v.pause();
          });
          if (namePillRef.current) namePillRef.current.style.opacity = "0";
          canvas.style.visibility = "hidden";
        } else {
          canvas.style.visibility = "visible";
        }
      },
      { threshold: 0 }
    );
    io.observe(track);

    const render = () => {
      const pp = p;
      const rise = 1 - easeOut(span(pp, 0, 0.12));
      const run = mix(-50, 76, span(pp, 0, 0.58));

      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${run}vw,${rise * 34}vh,0)`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `translate3d(${-run}vw,${rise * 34}vh,0)`;
      }
      if (capRef.current) {
        const capA = 1 - span(pp, 0.52, 0.57);
        capRef.current.style.opacity = String(capA);
        capRef.current.style.transform = `translate(-50%,calc(-50% + ${rise * 34}vh))`;
      }

      const intro = 1 - span(pp, 0, 0.05);
      for (const el of [hintRef.current, crossRef.current, glowRef.current]) {
        if (el) el.style.opacity = String(intro);
      }

      if (ruleRef.current) {
        ruleRef.current.style.transform = `scaleX(${ease(span(pp, 0.72, 0.86))})`;
      }

      const pr = span(pp, RIB_A, RIB_B);
      const head = mix(0, PATH_L + cards.length * STEP, pr);

      for (const c of cards) {
        const s = head - c.i * STEP;
        const end = PATH_L - CARD_W;
        if (s < end) {
          c.mesh.visible = s > CARD_W;
          c.rect = null;
          if (c.mesh.visible) poseRibbon(c, head);
        } else if (c.i < 4) {
          const st = mix(
            RIB_A,
            RIB_B,
            (end + c.i * STEP) / (PATH_L + cards.length * STEP)
          );
          const q = easeOut(span(pp, st, st + 0.13));
          c.mesh.visible = q > 0.001;
          if (c.mesh.visible) poseGrid(c, q);
        } else {
          c.mesh.visible = false;
          c.rect = null;
        }
      }

      renderer.render(scene, camera);
    };

    const hitTest = (clientX: number, clientY: number): CardData | null => {
      if (p <= 0.86) return null;
      const nx = clientX / W - 0.5;
      const ny = 0.5 - clientY / H;
      for (const c of cards) {
        const g = c.rect;
        if (!g) continue;
        const x = nx * g.vw;
        const y = ny * g.vh;
        if (Math.abs(x - g.x) < g.w / 2 && Math.abs(y - g.y) < g.h / 2) {
          return c;
        }
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      hoveredCard = hitTest(e.clientX, e.clientY);
      const pill = namePillRef.current;
      if (pill) {
        pill.style.opacity = hoveredCard ? "1" : "0";
        if (hoveredCard) {
          pill.textContent = hoveredCard.title;
          pill.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 16}px)`;
        }
      }
      stage.style.cursor = hoveredCard ? "pointer" : "default";
    };

    const onClick = (e: MouseEvent) => {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) {
        scrollTo(`#${hit.projectId}`);
      }
    };

    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("click", onClick);

    const loop = () => {
      if (isVisible) {
        const target = heroProgressRef.current;
        p += (target - p) * 0.09;
        if (Math.abs(target - p) < 0.00005) p = target;

        for (const c of cards) {
          if (c.mesh.visible && c.v.paused) {
            c.v.play().catch(() => {});
          } else if (!c.mesh.visible && !c.v.paused) {
            c.v.pause();
          }
        }
        render();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", resize);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("click", onClick);
      if (win.cancelIdleCallback) {
        win.cancelIdleCallback(idleId);
      } else {
        clearTimeout(idleId);
      }
      cards.forEach((c) => {
        c.v.pause();
        c.v.removeAttribute("src");
        c.v.load();
        c.tex.dispose();
        c.geo.dispose();
        c.mat.dispose();
      });
      renderer.dispose();
    };
  }, [heroProgressRef, scrollTo, reducedMotion]);

  if (reducedMotion) {
    return (
      <section
        id="hero-track"
        className="relative min-h-[100svh] flex flex-col justify-between bg-bg px-6 md:px-8 py-24 overflow-hidden"
        aria-label="Hero"
      >
        <div className="hero-glow" aria-hidden="true" />
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-6">
          <h1 className="font-normal text-[clamp(40px,6.7vw,130px)] leading-none tracking-[-0.055em]">
            {PROFILE.hero.headlineTop} {PROFILE.hero.headlineBottom}
          </h1>
          <p className="text-xs uppercase tracking-[0.06em] text-mid max-w-md">
            {PROFILE.hero.caption}
          </p>
        </div>
        <div className="flex flex-wrap justify-between items-end gap-4 text-xs text-mid font-mono">
          <p className="text-ink font-sans max-w-[24em]">
            {PROFILE.hero.bottomLeft}
          </p>
          <span>{PROFILE.hero.bottomCenter.join(" / ")}</span>
        </div>
      </section>
    );
  }

  return (
    <div id="hero-track" ref={trackRef} className="relative h-[900vh]">
      <section
        ref={stageRef}
        className="sticky top-0 h-[100svh] overflow-hidden bg-bg"
        aria-label="Interactive 3D video ribbon showcase"
      >
        <h1 aria-label={`${PROFILE.hero.headlineTop} ${PROFILE.hero.headlineBottom}`}>
          <div className="hero-hl hero-l1" ref={l1Ref} aria-hidden="true">
            <span>{PROFILE.hero.headlineTop}</span>
          </div>
          <div className="hero-hl hero-l2" ref={l2Ref} aria-hidden="true">
            <span>{PROFILE.hero.headlineBottom}</span>
          </div>
        </h1>

        <div className="hero-cap" ref={capRef}>
          {PROFILE.hero.caption}
        </div>
        <div className="hero-glow" ref={glowRef} aria-hidden="true" />
        <div className="hero-cross" ref={crossRef} aria-hidden="true">
          <i>+</i>
        </div>
        <div className="hero-rule" ref={ruleRef} aria-hidden="true" />

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block pointer-events-none"
          aria-hidden="true"
        />

        <div className="hero-hint" ref={hintRef} aria-hidden="true">
          {PROFILE.hero.hint}
        </div>

        <footer className="hero-bot">
          <p>{PROFILE.hero.bottomLeft}</p>
          <div className="bot-mid" aria-hidden="true">
            {PROFILE.hero.bottomCenter.map((item, idx) => (
              <React.Fragment key={item}>
                {idx > 0 && <s>/</s>}
                {item}
              </React.Fragment>
            ))}
          </div>
          <div className="bot-r" aria-hidden="true">
            {PROFILE.hero.bottomRight}
          </div>
        </footer>

        <div ref={namePillRef} className="hero-name-pill" aria-hidden="true" />
      </section>
    </div>
  );
}
