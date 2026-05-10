"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

type BarMode = "gold" | "silver";

interface Props {
  mode: BarMode;
  onToggle?: () => void;
}

interface ModeStyle {
  baseColor: number;
  warmTint: string;
  coolTint: string;
  warmGlow: number;
  coolGlow: number;
  ambient: number;
  rim: number;
  envIntensity: number;
  metalLabel: string;
  purity: string;
  serial: string;
  weight: string;
}

const STYLES: Record<BarMode, ModeStyle> = {
  gold: {
    baseColor: 0xc98a2b,
    warmTint: "rgba(255,216,168,0.55)",
    coolTint: "rgba(255,250,228,0.45)",
    warmGlow: 0xfff4d6,
    coolGlow: 0xcbe0ff,
    ambient: 0x443322,
    rim: 0xffc978,
    envIntensity: 1.6,
    metalLabel: "FINE GOLD",
    purity: "999.9",
    serial: "No. AU · 042719",
    weight: "1000 g"
  },
  silver: {
    baseColor: 0xd9d9d9,
    warmTint: "rgba(220,232,245,0.45)",
    coolTint: "rgba(245,250,255,0.5)",
    warmGlow: 0xeaf0ff,
    coolGlow: 0xc8d6ff,
    ambient: 0x223040,
    rim: 0xa8c4ff,
    envIntensity: 1.7,
    metalLabel: "FINE SILVER",
    purity: "999.0",
    serial: "No. AG · 042719",
    weight: "1000 g"
  }
};

function buildBar({
  L = 3.2,
  W = 1.3,
  H = 0.62,
  taperL = 0.14,
  taperW = 0.1,
  bevel = 0.085,
  cornerR = 0.12,
  bevelSegs = 14,
  cornerSegs = 12
} = {}) {
  function rrectPoly(hl: number, hw: number, r: number, seg: number) {
    r = Math.max(0.0001, Math.min(r, Math.min(hl, hw) - 0.001));
    const pts: number[][] = [];
    const corners: [number, number, number][] = [
      [hl - r, hw - r, 0],
      [-hl + r, hw - r, Math.PI / 2],
      [-hl + r, -hw + r, Math.PI],
      [hl - r, -hw + r, -Math.PI / 2]
    ];
    for (let c = 0; c < 4; c++) {
      const [cx, cz, start] = corners[c];
      for (let i = 0; i < seg; i++) {
        const a = start + (i / seg) * (Math.PI / 2);
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
    }
    return pts;
  }

  const baseHL = L / 2;
  const baseHW = W / 2;
  function baseAt(y: number) {
    const t = (y + H / 2) / H;
    return { hl: baseHL - t * taperL, hw: baseHW - t * taperW };
  }

  const rings: { y: number; hl: number; hw: number; r: number }[] = [];

  for (let i = 0; i <= bevelSegs; i++) {
    const phi = (i / bevelSegs) * (Math.PI / 2);
    const y = -H / 2 + bevel * (1 - Math.cos(phi));
    const insetExtra = bevel * (1 - Math.sin(phi));
    const b = baseAt(y);
    rings.push({ y, hl: Math.max(0.01, b.hl - insetExtra), hw: Math.max(0.01, b.hw - insetExtra), r: cornerR });
  }
  for (let i = 1; i <= 2; i++) {
    const y = -H / 2 + bevel + (i / 3) * (H - 2 * bevel);
    const b = baseAt(y);
    rings.push({ y, hl: b.hl, hw: b.hw, r: cornerR });
  }
  for (let i = 0; i <= bevelSegs; i++) {
    const phi = (1 - i / bevelSegs) * (Math.PI / 2);
    const y = H / 2 - bevel * (1 - Math.cos(phi));
    const insetExtra = bevel * (1 - Math.sin(phi));
    const b = baseAt(y);
    rings.push({ y, hl: Math.max(0.01, b.hl - insetExtra), hw: Math.max(0.01, b.hw - insetExtra), r: cornerR });
  }

  const polylines = rings.map((r) => rrectPoly(r.hl, r.hw, r.r, cornerSegs));
  const N = polylines[0].length;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rings.length; r++) {
    const y = rings[r].y;
    for (let i = 0; i < N; i++) {
      const [x, z] = polylines[r][i];
      positions.push(x, y, z);
    }
  }

  for (let r = 0; r < rings.length - 1; r++) {
    const a = r * N;
    const b = (r + 1) * N;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      indices.push(a + i, a + j, b + j);
      indices.push(a + i, b + j, b + i);
    }
  }

  const topBase = (rings.length - 1) * N;
  const topY = rings[rings.length - 1].y;
  const topCenter = positions.length / 3;
  positions.push(0, topY, 0);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    indices.push(topCenter, topBase + i, topBase + j);
  }

  const botBase = 0;
  const botY = rings[0].y;
  const botCenter = positions.length / 3;
  positions.push(0, botY, 0);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    indices.push(botCenter, botBase + j, botBase + i);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const vCount = positions.length / 3;
  const uvs = new Float32Array(vCount * 2);
  const H_total = rings[rings.length - 1].y - rings[0].y;
  for (let r = 0; r < rings.length; r++) {
    const poly = polylines[r];
    const yNorm = (rings[r].y - rings[0].y) / Math.max(0.0001, H_total);
    let total = 0;
    const segLen = [0];
    for (let i = 0; i < N; i++) {
      const [ax, az] = poly[i];
      const [bx, bz] = poly[(i + 1) % N];
      total += Math.hypot(bx - ax, bz - az);
      segLen.push(total);
    }
    for (let i = 0; i < N; i++) {
      const s = segLen[i] / total;
      const u = s * 0.1;
      const v = yNorm;
      uvs[(r * N + i) * 2] = u;
      uvs[(r * N + i) * 2 + 1] = v;
    }
  }
  uvs[botCenter * 2] = 0.05;
  uvs[botCenter * 2 + 1] = 0.0;
  uvs[topCenter * 2] = 0.5;
  uvs[topCenter * 2 + 1] = 0.5;

  const topRing = rings[rings.length - 1];
  const hlT = topRing.hl;
  const hwT = topRing.hw;
  const stampCenterU = 0.5 + 100 / 2048;
  const topScale = 0.8;
  for (let i = 0; i < N; i++) {
    const [x, z] = polylines[rings.length - 1][i];
    const u = stampCenterU + (x / (2 * hlT)) * topScale;
    const v = 0.5 - (z / (2 * hwT)) * topScale;
    uvs[(topBase + i) * 2] = u;
    uvs[(topBase + i) * 2 + 1] = v;
  }
  uvs[topCenter * 2] = stampCenterU;
  uvs[topCenter * 2 + 1] = 0.5;

  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

function makeStampBump(style: ModeStyle) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, W, H);

  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 40 + Math.random() * 320;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = Math.random() > 0.5 ? "#4a4a4a" : "#b0b0b0";
    ctx.lineWidth = 0.6 + Math.random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 80 + Math.random() * 380;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 1.0 + Math.random() * 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.65;
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 2 + Math.random() * 7;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "#303030");
    g.addColorStop(1, "rgba(128,128,128,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0a0a0a";
  const CX = W / 2 + 100;
  ctx.font = '800 170px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.metalLabel, CX, 260);
  ctx.font = '900 340px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.purity, CX, 560);
  ctx.font = '700 140px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.weight, CX, 790);
  ctx.font = '600 76px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.serial, CX, 920);
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 14;
  ctx.strokeRect(320, 100, W - 440, H - 200);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

function makeRough(style: ModeStyle) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  ctx.fillStyle = "#b4b4b4";
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 22; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 180 + Math.random() * 380;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = Math.random() > 0.5;
    const v = bright ? "rgba(210,210,210,0.35)" : "rgba(110,110,110,0.32)";
    g.addColorStop(0, v);
    g.addColorStop(1, "rgba(180,180,180,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  for (let i = 0; i < 14; i++) {
    const x = 100 + Math.random() * (W - 200);
    const y = 100 + Math.random() * (H - 200);
    const rx = 60 + Math.random() * 140;
    const ry = 35 + Math.random() * 70;
    const ang = Math.random() * Math.PI * 2;
    ctx.translate(x, y);
    ctx.rotate(ang);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
    g.addColorStop(0, "rgba(90,90,90,0.35)");
    g.addColorStop(1, "rgba(90,90,90,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();

  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 8 + Math.random() * 70;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = Math.random() > 0.5 ? "#f0f0f0" : "#606060";
    ctx.lineWidth = 0.3 + Math.random() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 80 + Math.random() * 260;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = Math.random() > 0.5 ? "#ffffff" : "#4a4a4a";
    ctx.lineWidth = 0.8 + Math.random() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.32;
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 120 + Math.random() * 400;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.1 + Math.random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  ctx.fillStyle = "rgba(220,220,220,0.18)";
  ctx.fillRect(0, 0, W, 80);
  ctx.fillRect(0, H - 80, W, 80);
  ctx.fillRect(0, 0, 80, H);
  ctx.fillRect(W - 80, 0, 80, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5a5a5a";
  const CX = W / 2 + 100;
  ctx.font = '800 170px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.metalLabel, CX, 260);
  ctx.font = '900 340px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.purity, CX, 560);
  ctx.font = '700 140px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.weight, CX, 790);
  ctx.font = '600 76px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.serial, CX, 920);
  ctx.strokeStyle = "#6a6a6a";
  ctx.lineWidth = 14;
  ctx.strokeRect(320, 100, W - 440, H - 200);

  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 16;
  return t;
}

function makeColorMap(style: ModeStyle) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 14; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 200 + Math.random() * 420;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, style.warmTint);
    g.addColorStop(1, style.warmTint.replace(/0\.\d+\)$/, "0)"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 180 + Math.random() * 360;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, style.coolTint);
    g.addColorStop(1, style.coolTint.replace(/0\.\d+\)$/, "0)"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 20 + Math.random() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(120,120,120,0.5)");
    g.addColorStop(1, "rgba(120,120,120,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.globalAlpha = 1.0;

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

function makeMaterial(mode: BarMode) {
  const style = STYLES[mode];
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(style.baseColor),
    metalness: 1.0,
    roughness: 0.32,
    envMapIntensity: style.envIntensity,
    clearcoat: 0.3,
    clearcoatRoughness: 0.18,
    reflectivity: 1.0,
    side: THREE.DoubleSide,
    map: makeColorMap(style),
    roughnessMap: makeRough(style),
    bumpMap: makeStampBump(style),
    bumpScale: 1.2
  });
}

export default function PreciousBar({ mode, onToggle }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    let w = container.clientWidth || 480;
    let h = container.clientHeight || 600;
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.85;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 200);
    camera.position.set(0, 0.4, 6.2);

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;

    const keyLight = new THREE.DirectionalLight(0xfff2d0, 1.2);
    keyLight.position.set(-4, 6, 4);
    scene.add(keyLight);
    const fill = new THREE.DirectionalLight(0xbfd4ff, 0.3);
    fill.position.set(5, 3, 2);
    scene.add(fill);
    const rim = new THREE.SpotLight(0xffc978, 1.5, 20, Math.PI / 6, 0.5, 1.2);
    rim.position.set(2, 4, -5);
    scene.add(rim);
    scene.add(rim.target);
    const rectLight1 = new THREE.RectAreaLight(0xfff4d6, 4, 6, 2);
    rectLight1.position.set(-3, 5, 2);
    rectLight1.lookAt(0, 0, 0);
    scene.add(rectLight1);
    const rectLight2 = new THREE.RectAreaLight(0xcbe0ff, 2, 5, 2);
    rectLight2.position.set(3, 3, 3);
    rectLight2.lookAt(0, 0, 0);
    scene.add(rectLight2);
    scene.add(new THREE.AmbientLight(0x443322, 0.15));

    const barGeo = buildBar();
    const material = makeMaterial(mode);
    const bar = new THREE.Mesh(barGeo, material);
    meshRef.current = bar;

    const barPivot = new THREE.Group();
    bar.rotation.z = Math.PI / 2;
    const tilt = new THREE.Group();
    tilt.rotation.x = 0.22;
    tilt.rotation.z = -0.08;
    barPivot.add(bar);
    tilt.add(barPivot);
    scene.add(tilt);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3;
    controls.maxDistance = 14;
    controls.enablePan = false;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.8, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    let autoRotate = true;
    let lastInteract = 0;
    controls.addEventListener("start", () => {
      autoRotate = false;
      lastInteract = performance.now();
    });
    controls.addEventListener("end", () => {
      lastInteract = performance.now();
    });

    const onResize = () => {
      w = container.clientWidth || 480;
      h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloom.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let pointerDown = false;
    let dragDist = 0;
    const dom = renderer.domElement;
    const onDown = () => {
      pointerDown = true;
      dragDist = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (pointerDown) dragDist += Math.abs(e.movementX) + Math.abs(e.movementY);
    };
    const onUp = () => {
      if (pointerDown && dragDist < 6 && onToggle) onToggle();
      pointerDown = false;
    };
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointermove", onMove);
    dom.addEventListener("pointerup", onUp);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = clock.getDelta();
      if (!autoRotate && performance.now() - lastInteract > 2000) autoRotate = true;
      if (autoRotate) barPivot.rotation.y += dt * 0.6;
      camera.position.y = 0.4 + Math.sin(clock.elapsedTime * 0.25) * 0.06;
      controls.update();
      composer.render();
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      dom.removeEventListener("pointerdown", onDown);
      dom.removeEventListener("pointermove", onMove);
      dom.removeEventListener("pointerup", onUp);
      controls.dispose();
      barGeo.dispose();
      material.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  useEffect(() => {
    const bar = meshRef.current;
    if (!bar) return;
    const oldMat = bar.material as THREE.MeshPhysicalMaterial;
    bar.material = makeMaterial(mode);
    oldMat.map?.dispose();
    oldMat.roughnessMap?.dispose();
    oldMat.bumpMap?.dispose();
    oldMat.dispose();
  }, [mode]);

  return <div ref={mountRef} className="precious-bar-stage" />;
}
