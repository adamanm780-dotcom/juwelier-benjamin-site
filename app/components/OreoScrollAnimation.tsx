"use client";

import { useEffect, useRef } from "react";

const FRAME_COUNT = 55;
const FRAME_WIDTH = 480;
const FRAME_HEIGHT = 480;

export default function OreoScrollAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FRAME_WIDTH * dpr;
    canvas.height = FRAME_HEIGHT * dpr;
    ctx.scale(dpr, dpr);

    function drawFrame(idx: number) {
      if (currentFrameRef.current === idx) return;
      const img = framesRef.current[idx];
      if (!ctx || !img || !img.complete || img.naturalWidth === 0) return;
      ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      ctx.drawImage(img, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      currentFrameRef.current = idx;
    }

    const frames: HTMLImageElement[] = [];
    let firstLoaded = false;
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = `/assets/oreo-frames/frame-${String(i).padStart(3, "0")}.webp`;
      if (i === 1) {
        img.onload = () => {
          if (firstLoaded) return;
          firstLoaded = true;
          drawFrame(0);
        };
      }
      frames.push(img);
    }
    framesRef.current = frames;

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const wrap = canvas?.closest<HTMLElement>(".hero-scroll-wrap");
        if (!wrap) {
          drawFrame(FRAME_COUNT - 1);
          return;
        }
        const rect = wrap.getBoundingClientRect();
        const total = wrap.offsetHeight - window.innerHeight;
        if (total <= 0) {
          drawFrame(FRAME_COUNT - 1);
          return;
        }
        const scrolled = -rect.top;
        const progress = Math.max(0, Math.min(1, scrolled / total));
        const idx = Math.min(FRAME_COUNT - 1, Math.floor(progress * FRAME_COUNT));
        drawFrame(idx);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="oreo-scroll-anim" aria-hidden="true">
      <canvas ref={canvasRef} style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT }} />
    </div>
  );
}
