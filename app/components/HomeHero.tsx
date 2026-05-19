"use client";

import { useEffect, useRef } from "react";

const FRAME_COUNT = 50;
const frameSrc = (i: number) =>
  `/assets/lay3-frames/frame-${String(i + 1).padStart(3, "0")}.webp`;

const LAYER_PARALLAX = {
  bg: { x: 14, y: 8 },
  lay2: { x: 36, y: 18 },
  rocks: { x: 62, y: 28 },
  frames: { x: 110, y: 48 }
};

export default function HomeHero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const lay2Ref = useRef<HTMLDivElement>(null);
  const rocksRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef<HTMLDivElement>(null);
  const frameImgRef = useRef<HTMLImageElement>(null);
  const frameIdxRef = useRef(0);

  const targetMouse = useRef({ x: 0, y: 0 });
  const currentMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    const preload = () => {
      for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.src = frameSrc(i);
        imgs.push(img);
      }
    };
    if ("requestIdleCallback" in window) {
      (window as Window & typeof globalThis).requestIdleCallback(preload, { timeout: 1500 });
    } else {
      setTimeout(preload, 300);
    }
    return () => {
      imgs.forEach((i) => (i.src = ""));
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const m = currentMouse.current;
      const t = targetMouse.current;
      m.x += (t.x - m.x) * 0.085;
      m.y += (t.y - m.y) * 0.085;

      const apply = (el: HTMLDivElement | null, f: { x: number; y: number }) => {
        if (!el) return;
        el.style.setProperty("--tx", `${m.x * f.x}px`);
        el.style.setProperty("--ty", `${m.y * f.y}px`);
      };
      apply(bgRef.current, LAYER_PARALLAX.bg);
      apply(lay2Ref.current, LAYER_PARALLAX.lay2);
      apply(rocksRef.current, LAYER_PARALLAX.rocks);
      apply(framesRef.current, LAYER_PARALLAX.frames);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const sec = sectionRef.current;
      const img = frameImgRef.current;
      if (!sec || !img) return;
      const rect = sec.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const traveled = window.innerHeight - rect.top;
      const t = Math.max(0, Math.min(1, traveled / total));
      const idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.floor(t * FRAME_COUNT)));
      if (idx !== frameIdxRef.current) {
        frameIdxRef.current = idx;
        img.src = frameSrc(idx);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    targetMouse.current.x = -px * 2;
    targetMouse.current.y = -py * 2;
  };

  const onMouseLeave = () => {
    targetMouse.current.x = 0;
    targetMouse.current.y = 0;
  };

  return (
    <section
      ref={sectionRef}
      className="home-hero section"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div ref={bgRef} className="gh-layer gh-layer-bg" aria-hidden="true">
        <img src="/assets/lay.webp" alt="" />
      </div>

      <div ref={lay2Ref} className="gh-layer gh-layer-lay2" aria-hidden="true">
        <img
          src="/assets/lay2.webp"
          alt=""
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      </div>

      <div ref={rocksRef} className="gh-layer gh-layer-rocks" aria-hidden="true">
        <img src="/assets/lay4.webp" alt="" />
      </div>

      <div ref={framesRef} className="gh-layer gh-layer-frames" aria-hidden="true">
        <img ref={frameImgRef} src={frameSrc(0)} alt="" />
      </div>

      <div className="gh-copy" data-reveal>
        <p className="eyebrow">FAMILIENGEFÜHRT SEIT 1965</p>
        <h1>
          Meisterhafte
          <br />
          <i>Juwelierkunst</i>
          <br />
          mit Tradition.
        </h1>
        <span className="rule" />
        <p className="body-text">
          Im Herzen von Wiesbaden — für Schmuck, Uhren, Trauringe,
          Sonderanfertigungen und diskreten Goldankauf auf höchstem Niveau.
        </p>
        <a className="link-line" href="/shop">KOLLEKTIONEN ENTDECKEN</a>
      </div>
    </section>
  );
}
