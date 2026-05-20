"use client";

import { useEffect, useRef, useState } from "react";

const FRAME_COUNT = 50;
const ANIMS = ["lay3", "ert", "tzu"] as const;
type AnimKey = (typeof ANIMS)[number];

const frameSrc = (anim: AnimKey, i: number) =>
  `/assets/${anim}-frames/frame-${String(i + 1).padStart(3, "0")}.webp`;

const ANIM_LABEL: Record<AnimKey, string> = {
  lay3: "Solitär-Ring Animation",
  ert: "Doppel-Emerald Ring Animation",
  tzu: "Platin-Band Ring Animation"
};

const LAYER_PARALLAX = {
  bg: { x: 14, y: 8 },
  lay2: { x: 36, y: 18 },
  rocks: { x: 62, y: 28 },
  frames: { x: 110, y: 48 }
};

type Order = [AnimKey, AnimKey, AnimKey];

export default function HomeHero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const lay2Ref = useRef<HTMLDivElement>(null);
  const rocksRef = useRef<HTMLDivElement>(null);

  const layerRefs: Record<AnimKey, React.RefObject<HTMLDivElement | null>> = {
    lay3: useRef<HTMLDivElement | null>(null),
    ert: useRef<HTMLDivElement | null>(null),
    tzu: useRef<HTMLDivElement | null>(null)
  };
  const imgRefs: Record<AnimKey, React.RefObject<HTMLImageElement | null>> = {
    lay3: useRef<HTMLImageElement | null>(null),
    ert: useRef<HTMLImageElement | null>(null),
    tzu: useRef<HTMLImageElement | null>(null)
  };
  const frameIdxRef = useRef<Record<AnimKey, number>>({ lay3: 0, ert: 0, tzu: 0 });

  const [order, setOrder] = useState<Order>(["ert", "lay3", "tzu"]);
  const orderRef = useRef<Order>(order);
  useEffect(() => {
    orderRef.current = order;
  }, [order]);
  const center = order[1];

  const targetMouse = useRef({ x: 0, y: 0 });
  const currentMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const imgs: HTMLImageElement[] = [];
    const preload = () => {
      ANIMS.forEach((anim) => {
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
      ANIMS.forEach((anim) => apply(layerRefs[anim].current, LAYER_PARALLAX.frames));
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
      const anim = orderRef.current[1];
      const img = imgRefs[anim].current;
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

  const scrollToWrapTop = () => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const top = wrap.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: "smooth" });
  };
  const rotateNext = () => {
    setOrder(([l, c, r]) => [c, r, l] as Order);
    scrollToWrapTop();
  };
  const rotatePrev = () => {
    setOrder(([l, c, r]) => [r, l, c] as Order);
    scrollToWrapTop();
  };
  const switchTo = (anim: AnimKey) => {
    if (anim === order[1]) return;
    if (anim === order[2]) rotateNext();
    else if (anim === order[0]) rotatePrev();
  };

  const positionClass = (anim: AnimKey) => {
    const idx = order.indexOf(anim);
    if (idx === 1) return "is-active";
    if (idx === 0) return "is-thumb-left";
    return "is-thumb-right";
  };

  return (
    <div ref={wrapRef} className="home-hero-scroll-wrap">
      <section
        ref={sectionRef}
        className={`home-hero section anim-${center}-active`}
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

        {ANIMS.map((anim) => {
          const cls = positionClass(anim);
          const isCenter = cls === "is-active";
          return (
            <div
              key={anim}
              ref={layerRefs[anim]}
              className={`gh-layer gh-anim ${cls}`}
              role="button"
              tabIndex={isCenter ? -1 : 0}
              aria-label={ANIM_LABEL[anim]}
              aria-current={isCenter ? "true" : undefined}
              onClick={() => switchTo(anim)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") switchTo(anim);
              }}
            >
              <img ref={imgRefs[anim]} src={frameSrc(anim, 0)} alt="" />
            </div>
          );
        })}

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
            onClick={rotatePrev}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <div className="gh-anim-dots" aria-hidden="true">
            {ANIMS.map((anim) => (
              <span key={anim} className={anim === center ? "is-on" : ""} />
            ))}
          </div>
          <button
            type="button"
            className="gh-anim-arrow"
            aria-label="Nächster Ring"
            onClick={rotateNext}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      </section>
    </div>
  );
}
