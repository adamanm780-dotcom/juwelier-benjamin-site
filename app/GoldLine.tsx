"use client";

import { useEffect, useRef, useState } from "react";

export default function GoldLine() {
  const pathRef = useRef<SVGPathElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const a1 = document.querySelector<HTMLElement>('[data-ring-anchor="1"]');
      const a2 = document.querySelector<HTMLElement>('[data-ring-anchor="2"]');
      const a3 = document.querySelector<HTMLElement>('[data-ring-anchor="3"]');
      const a4 = document.querySelector<HTMLElement>('[data-ring-anchor="4"]');
      const path = pathRef.current;
      const dotsG = dotsRef.current;
      if (!a1 || !a2 || !a3 || !path || !dotsG) return;

      const sy = window.scrollY;
      const r1 = a1.getBoundingClientRect();
      const r2 = a2.getBoundingClientRect();
      const r3 = a3.getBoundingClientRect();
      const r4 = a4 ? a4.getBoundingClientRect() : null;

      const x1 = r1.left + r1.width / 2;
      const y1 = r1.top + sy + r1.height / 2;
      const x2 = r2.left + r2.width / 2;
      const y2 = r2.top + sy + r2.height / 2;
      const x3 = r3.left + r3.width / 2;
      const y3 = r3.top + sy + r3.height / 2;
      const x4 = r4 ? r4.left + r4.width / 2 : null;
      const y4 = r4 ? r4.top + sy + r4.height / 2 : null;

      const docW = document.documentElement.scrollWidth;
      const docH = document.documentElement.scrollHeight;
      setSize({ w: docW, h: docH });

      const seg1 = y2 - y1;
      const seg2 = y3 - y2;

      const cp1x = x1 + (x2 - x1) * 0.15;
      const cp1y = y1 + seg1 * 0.45;
      const cp2x = x2 - (x2 - x1) * 0.15;
      const cp2y = y2 - seg1 * 0.45;

      const cp3x = x2 + (x3 - x2) * 0.15;
      const cp3y = y2 + seg2 * 0.45;
      const cp4x = x3 - (x3 - x2) * 0.15;
      const cp4y = y3 - seg2 * 0.45;

      const startX = x1;
      const startY = Math.max(0, y1 - 260);

      const segments: string[] = [
        `M ${startX.toFixed(1)} ${startY.toFixed(1)}`,
        `L ${x1.toFixed(1)} ${y1.toFixed(1)}`,
        `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        `C ${cp3x.toFixed(1)} ${cp3y.toFixed(1)}, ${cp4x.toFixed(1)} ${cp4y.toFixed(1)}, ${x3.toFixed(1)} ${y3.toFixed(1)}`
      ];

      if (x4 != null && y4 != null) {
        const seg3 = y4 - y3;
        const cp5x = x3 + (x4 - x3) * 0.15;
        const cp5y = y3 + seg3 * 0.45;
        const cp6x = x4 - (x4 - x3) * 0.15;
        const cp6y = y4 - seg3 * 0.45;
        segments.push(
          `C ${cp5x.toFixed(1)} ${cp5y.toFixed(1)}, ${cp6x.toFixed(1)} ${cp6y.toFixed(1)}, ${x4.toFixed(1)} ${y4.toFixed(1)}`
        );
        const endX = x4;
        const endY = Math.min(docH, y4 + 260);
        segments.push(`L ${endX.toFixed(1)} ${endY.toFixed(1)}`);
      } else {
        const endX = x3;
        const endY = Math.min(docH, y3 + 260);
        segments.push(`L ${endX.toFixed(1)} ${endY.toFixed(1)}`);
      }

      const d = segments.join(" ");

      path.setAttribute("d", d);

      while (dotsG.firstChild) dotsG.removeChild(dotsG.firstChild);
      const points: { x: number; y: number }[] = [
        { x: x1, y: y1 },
        { x: x2, y: y2 },
        { x: x3, y: y3 }
      ];
      if (x4 != null && y4 != null) points.push({ x: x4, y: y4 });
      for (const pt of points) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", pt.x.toFixed(1));
        c.setAttribute("cy", pt.y.toFixed(1));
        c.setAttribute("r", "3");
        c.setAttribute("fill", "#f1d08a");
        c.setAttribute("filter", "url(#dotGlow)");
        dotsG.appendChild(c);
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    const t1 = window.setTimeout(update, 200);
    const t2 = window.setTimeout(update, 800);
    const t3 = window.setTimeout(update, 2000);
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule);
    document.fonts?.ready?.then(update);

    return () => {
      window.removeEventListener("resize", schedule);
      window.removeEventListener("load", schedule);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg
      className="gold-line-svg"
      width={size.w || 0}
      height={size.h || 0}
      viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="goldLineGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(241,208,138,0)" />
          <stop offset="6%" stopColor="rgba(241,208,138,0.85)" />
          <stop offset="50%" stopColor="rgba(201,155,85,0.7)" />
          <stop offset="94%" stopColor="rgba(201,155,85,0.6)" />
          <stop offset="100%" stopColor="rgba(201,155,85,0)" />
        </linearGradient>
        <filter id="dotGlow" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        ref={pathRef}
        d=""
        stroke="url(#goldLineGradient)"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      <g ref={dotsRef} />
    </svg>
  );
}
