"use client";

import { useEffect, useRef } from "react";

const SEEDS = ["seed1", "seed2", "seed3"] as const;
const FRAME_COUNTS = [97, 97, 50];
const TAIL_PAD = 1500;
const NATIVE_W = 1080;
const NATIVE_H = Math.round(NATIVE_W * 9 / 16);

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function pad(n: number) {
  return n.toString().padStart(3, "0");
}

export default function ScrollRing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = NATIVE_W * dpr;
    canvas.height = NATIVE_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const imgs: (HTMLImageElement | null)[][] = SEEDS.map((_, i) =>
      new Array(FRAME_COUNTS[i]).fill(null)
    );

    for (let s = 0; s < SEEDS.length; s++) {
      for (let i = 0; i < FRAME_COUNTS[s]; i++) {
        const im = new Image();
        im.decoding = "async";
        const idx = i;
        const seedIdx = s;
        im.onload = () => {
          if (im.decode) {
            im.decode()
              .then(() => {
                imgs[seedIdx][idx] = im;
              })
              .catch(() => {
                imgs[seedIdx][idx] = im;
              });
          } else {
            imgs[seedIdx][idx] = im;
          }
        };
        im.src = `/assets/${SEEDS[s]}/f_${pad(i + 1)}.png`;
      }
    }

    let raf = 0;
    let lastFrame = -1;
    let lastSeed = -1;

    const update = () => {
      raf = 0;
      const a1 = document.querySelector<HTMLElement>('[data-ring-anchor="1"]');
      const a2 = document.querySelector<HTMLElement>('[data-ring-anchor="2"]');
      const a3 = document.querySelector<HTMLElement>('[data-ring-anchor="3"]');
      const a4 = document.querySelector<HTMLElement>('[data-ring-anchor="4"]');
      if (!a1 || !a2 || !a3) return;

      const r1 = a1.getBoundingClientRect();
      const r2 = a2.getBoundingClientRect();
      const r3 = a3.getBoundingClientRect();
      const r4 = a4 ? a4.getBoundingClientRect() : null;
      const sy = window.scrollY;
      const vh = window.innerHeight;

      const a1DocY = r1.top + sy + r1.height / 2;
      const a2DocY = r2.top + sy + r2.height / 2;
      const a3DocY = r3.top + sy + r3.height / 2;
      const a4DocY = r4 ? r4.top + sy + r4.height / 2 : null;

      const a1Vx = r1.left + r1.width / 2;
      const a2Vx = r2.left + r2.width / 2;
      const a3Vx = r3.left + r3.width / 2;
      const a4Vx = r4 ? r4.left + r4.width / 2 : null;
      const a1Vy = r1.top + r1.height / 2;
      const a2Vy = r2.top + r2.height / 2;
      const a3Vy = r3.top + r3.height / 2;
      const a4Vy = r4 ? r4.top + r4.height / 2 : null;

      const phase1End = Math.max(1, a2DocY - vh * 0.5);
      const phase2End = Math.max(phase1End + 1, a3DocY - vh * 0.5);
      const phase3End =
        a4DocY != null ? Math.max(phase2End + 1, a4DocY - vh * 0.5) : null;
      const tailEnd =
        phase3End != null ? phase3End + TAIL_PAD : phase2End + TAIL_PAD;

      let cx: number;
      let cy: number;
      let w: number;
      let seedIdx: 0 | 1 | 2;
      let frameP: number;

      if (sy <= phase1End) {
        const p = clamp(sy / phase1End);
        cx = a1Vx + (a2Vx - a1Vx) * p;
        cy = a1Vy + (a2Vy - a1Vy) * p;
        w = r1.width + (r2.width - r1.width) * p;
        seedIdx = 0;
        frameP = p;
      } else if (sy <= phase2End) {
        const p = clamp((sy - phase1End) / (phase2End - phase1End));
        cx = a2Vx + (a3Vx - a2Vx) * p;
        cy = a2Vy + (a3Vy - a2Vy) * p;
        w = r2.width + (r3.width - r2.width) * p;
        seedIdx = 1;
        frameP = p;
      } else if (phase3End != null && a4Vx != null && a4Vy != null && r4) {
        if (sy <= phase3End) {
          const p = clamp((sy - phase2End) / (phase3End - phase2End));
          cx = a3Vx + (a4Vx - a3Vx) * p;
          cy = a3Vy + (a4Vy - a3Vy) * p;
          w = r3.width + (r4.width - r3.width) * p;
          seedIdx = 2;
          frameP = p;
        } else {
          cx = a4Vx;
          cy = a4Vy;
          w = r4.width;
          seedIdx = 2;
          frameP = 1;
        }
      } else if (sy <= tailEnd) {
        cx = a3Vx;
        cy = a3Vy;
        w = r3.width;
        seedIdx = 1;
        frameP = clamp((sy - phase1End) / (tailEnd - phase1End));
      } else {
        cx = a3Vx;
        cy = a3Vy;
        w = r3.width;
        seedIdx = 1;
        frameP = 1;
      }

      const frameCount = FRAME_COUNTS[seedIdx];
      const frameIdx = Math.max(
        0,
        Math.min(frameCount - 1, Math.round(frameP * (frameCount - 1)))
      );

      const dimStart = phase1End * 0.55;
      const dimEnd = phase2End;
      const dimP = clamp((sy - dimStart) / Math.max(1, dimEnd - dimStart));
      const brightness = 1 - dimP * 0.42;
      const saturate = 1 - dimP * 0.18;
      const opacity = 1 - dimP * 0.1;

      container.style.left = `${cx}px`;
      container.style.top = `${cy}px`;
      container.style.width = `${w}px`;
      container.style.filter = `brightness(${brightness.toFixed(3)}) saturate(${saturate.toFixed(3)}) drop-shadow(0 18px 40px rgba(0,0,0,.55))`;
      container.style.opacity = opacity.toFixed(3);

      if (frameIdx !== lastFrame || seedIdx !== lastSeed) {
        const im = imgs[seedIdx][frameIdx];
        if (im) {
          ctx.clearRect(0, 0, NATIVE_W, NATIVE_H);
          ctx.drawImage(im, 0, 0, NATIVE_W, NATIVE_H);
          lastFrame = frameIdx;
          lastSeed = seedIdx;
          if (fallbackRef.current && fallbackRef.current.style.opacity !== "0") {
            fallbackRef.current.style.opacity = "0";
          }
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    const drawWhenReady = () => {
      const anyLoaded = imgs.some((seed) => seed.some((x) => x !== null));
      if (anyLoaded) update();
      else setTimeout(drawWhenReady, 30);
    };
    drawWhenReady();
    const tA = setTimeout(update, 250);
    const tB = setTimeout(update, 800);
    const tC = setTimeout(update, 2000);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(tA);
      clearTimeout(tB);
      clearTimeout(tC);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={containerRef} className="scroll-ring" aria-hidden="true">
      <img
        ref={fallbackRef}
        src="/assets/seed1/f_001.png"
        alt=""
        className="scroll-ring-fallback"
        decoding="sync"
        fetchPriority="high"
      />
      <canvas ref={canvasRef} className="scroll-ring-canvas" />
    </div>
  );
}
