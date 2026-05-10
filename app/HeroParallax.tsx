"use client";

import { useEffect } from "react";

export default function HeroParallax() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!hero) return;

    const layers = Array.from(hero.querySelectorAll<HTMLElement>("[data-parallax]"));
    const shards = Array.from(hero.querySelectorAll<HTMLElement>(".hero-shard"));
    const ring = document.querySelector<HTMLElement>(".scroll-ring");

    const shardOffsets = new WeakMap<HTMLElement, { dx: number; dy: number }>();

    const measureShards = () => {
      const heroDoc = hero.getBoundingClientRect();
      const hCx = heroDoc.left + heroDoc.width / 2;
      const hCy = heroDoc.top + heroDoc.height / 2;
      for (const s of shards) {
        s.style.setProperty("--sx", "0px");
        s.style.setProperty("--sy", "0px");
        const r = s.getBoundingClientRect();
        const dx = hCx - (r.left + r.width / 2);
        const dy = hCy - (r.top + r.height / 2);
        shardOffsets.set(s, { dx, dy });
      }
    };

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    const RANGE_X = 32;
    const RANGE_Y = 22;
    const EASE = 0.085;

    const isTouch =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none) and (pointer: coarse)").matches;

    const onMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetX = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width / 2)));
      targetY = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const TILT_RANGE_X = 25;
    const TILT_RANGE_Y = 20;
    let baselineBeta: number | null = null;

    const onOrient = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma;
      const beta = e.beta;
      if (gamma == null || beta == null) return;
      const isLandscape =
        typeof window !== "undefined" && window.innerWidth > window.innerHeight;
      const rawX = isLandscape ? beta : gamma;
      const rawY = isLandscape ? -gamma : beta;
      if (baselineBeta === null) baselineBeta = rawY;
      targetX = Math.max(-1, Math.min(1, rawX / TILT_RANGE_X));
      targetY = Math.max(-1, Math.min(1, (rawY - baselineBeta) / TILT_RANGE_Y));
    };

    type IOSDeviceOrientation = typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    const requestOrientPermissionOnce = () => {
      const Ctor = (typeof window !== "undefined"
        ? (window.DeviceOrientationEvent as IOSDeviceOrientation | undefined)
        : undefined);
      if (Ctor && typeof Ctor.requestPermission === "function") {
        Ctor.requestPermission()
          .then((res) => {
            if (res === "granted") {
              window.addEventListener("deviceorientation", onOrient);
            }
          })
          .catch(() => {});
      } else {
        window.addEventListener("deviceorientation", onOrient);
      }
      window.removeEventListener("touchstart", requestOrientPermissionOnce);
    };

    const tick = () => {
      curX += (targetX - curX) * EASE;
      curY += (targetY - curY) * EASE;

      const sy = window.scrollY;
      const heroH = hero.offsetHeight;
      const scrollP = Math.max(0, Math.min(1, sy / Math.max(1, heroH * 0.85)));

      for (const el of layers) {
        const depth = parseFloat(el.dataset.parallax || "1");
        const dx = -curX * RANGE_X * depth;
        const dy = -curY * RANGE_Y * depth;
        el.style.setProperty("--px", `${dx.toFixed(2)}px`);
        el.style.setProperty("--py", `${dy.toFixed(2)}px`);
      }

      for (const s of shards) {
        const off = shardOffsets.get(s);
        if (!off) continue;
        const sx = off.dx * scrollP;
        const syPx = off.dy * scrollP;
        s.style.setProperty("--sx", `${sx.toFixed(2)}px`);
        s.style.setProperty("--sy", `${syPx.toFixed(2)}px`);
      }

      if (ring) {
        const ringDepth = 1.6;
        const dx = -curX * RANGE_X * ringDepth;
        const dy = -curY * RANGE_Y * ringDepth;
        ring.style.setProperty("--px", `${dx.toFixed(2)}px`);
        ring.style.setProperty("--py", `${dy.toFixed(2)}px`);
      }
      raf = requestAnimationFrame(tick);
    };

    measureShards();
    raf = requestAnimationFrame(tick);

    const onResize = () => measureShards();
    const tA = window.setTimeout(measureShards, 300);
    const tB = window.setTimeout(measureShards, 1200);

    if (isTouch) {
      const Ctor = window.DeviceOrientationEvent as
        | (typeof DeviceOrientationEvent & {
            requestPermission?: () => Promise<"granted" | "denied">;
          })
        | undefined;
      if (Ctor && typeof Ctor.requestPermission === "function") {
        window.addEventListener("touchstart", requestOrientPermissionOnce, {
          once: true,
          passive: true,
        });
      } else {
        window.addEventListener("deviceorientation", onOrient);
      }
    } else {
      hero.addEventListener("mousemove", onMove);
      hero.addEventListener("mouseleave", onLeave);
    }
    window.addEventListener("resize", onResize);
    return () => {
      hero.removeEventListener("mousemove", onMove);
      hero.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("deviceorientation", onOrient);
      window.removeEventListener("touchstart", requestOrientPermissionOnce);
      window.removeEventListener("resize", onResize);
      clearTimeout(tA);
      clearTimeout(tB);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
