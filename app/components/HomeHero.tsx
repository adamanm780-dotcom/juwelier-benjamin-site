"use client";

import { useEffect, useRef, useState } from "react";

const FRAME_COUNT = 50;
type AnimKey = "lay3" | "ert";

const frameSrc = (anim: AnimKey, i: number) =>
  `/assets/${anim}-frames/frame-${String(i + 1).padStart(3, "0")}.webp`;

const LAYER_PARALLAX = {
  bg: { x: 14, y: 8 },
  lay2: { x: 36, y: 18 },
  rocks: { x: 62, y: 28 },
  frames: { x: 110, y: 48 }
};

export default function HomeHero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const lay2Ref = useRef<HTMLDivElement>(null);
  const rocksRef = useRef<HTMLDivElement>(null);

  const lay3FrameImgRef = useRef<HTMLImageElement>(null);
  const ertFrameImgRef = useRef<HTMLImageElement>(null);
  const lay3LayerRef = useRef<HTMLDivElement>(null);
  const ertLayerRef = useRef<HTMLDivElement>(null);
  const frameIdxRef = useRef({ lay3: 0, ert: 0 });

  const [activeAnim, setActiveAnim] = useState<AnimKey>("lay3");
  const activeAnimRef = useRef<AnimKey>("lay3");
  useEffect(() => {
    activeAnimRef.current = activeAnim;
  }, [activeAnim]);

  const targetMouse = useRef({ x: 0, y: 0 });
  const currentMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    const preload = () => {
      (["lay3", "ert"] as AnimKey[]).forEach((anim) => {
        for (let i = 0; i < FRAME_COUNT; i++) {
          const img = new Image();
          img.src = frameSrc(anim, i);
          imgs.push(img);
        }
      });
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
      apply(lay3LayerRef.current, LAYER_PARALLAX.frames);
      apply(ertLayerRef.current, LAYER_PARALLAX.frames);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const wrap = wrapRef.current;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const scrolled = -rect.top;
      const t = Math.max(0, Math.min(1, scrolled / total));
      const idx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.floor(t * FRAME_COUNT)));
      const anim = activeAnimRef.current;
      const img = anim === "lay3" ? lay3FrameImgRef.current : ertFrameImgRef.current;
      if (img && idx !== frameIdxRef.current[anim]) {
        frameIdxRef.current[anim] = idx;
        img.src = frameSrc(anim, idx);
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

  const switchTo = (anim: AnimKey) => {
    if (anim === activeAnim) return;
    setActiveAnim(anim);
    const wrap = wrapRef.current;
    if (wrap) {
      const top = wrap.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div ref={wrapRef} className="home-hero-scroll-wrap">
      <section
        ref={sectionRef}
        className={`home-hero section anim-${activeAnim}-active`}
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

        <div
          ref={lay3LayerRef}
          className={`gh-layer gh-anim ${activeAnim === "lay3" ? "is-active" : "is-thumb"}`}
          role="button"
          tabIndex={activeAnim === "lay3" ? -1 : 0}
          aria-label="Solitär-Ring Animation"
          onClick={() => switchTo("lay3")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") switchTo("lay3");
          }}
        >
          <img ref={lay3FrameImgRef} src={frameSrc("lay3", 0)} alt="" />
        </div>

        <div
          ref={ertLayerRef}
          className={`gh-layer gh-anim ${activeAnim === "ert" ? "is-active" : "is-thumb"}`}
          role="button"
          tabIndex={activeAnim === "ert" ? -1 : 0}
          aria-label="Doppel-Emerald Ring Animation"
          onClick={() => switchTo("ert")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") switchTo("ert");
          }}
        >
          <img ref={ertFrameImgRef} src={frameSrc("ert", 0)} alt="" />
        </div>

        <div className="gh-copy gh-copy-hauch" data-reveal>
          <h1>
            <span className="hauch-lead">Ein Hauch von Luxus</span>
            <span className="hauch-tail">mit Tradition</span>
          </h1>
        </div>

        <div className="gh-anim-nav" aria-label="Animation wechseln">
          <button
            type="button"
            className="gh-anim-arrow"
            aria-label="Vorheriger Ring"
            onClick={() => switchTo(activeAnim === "lay3" ? "ert" : "lay3")}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <div className="gh-anim-dots" aria-hidden="true">
            <span className={activeAnim === "lay3" ? "is-on" : ""} />
            <span className={activeAnim === "ert" ? "is-on" : ""} />
          </div>
          <button
            type="button"
            className="gh-anim-arrow"
            aria-label="Nächster Ring"
            onClick={() => switchTo(activeAnim === "lay3" ? "ert" : "lay3")}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </section>
    </div>
  );
}
