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
  barColor: number;
  coinColor: number;
  chainColor: number;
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
  coinFaceLabel: string;
  coinFaceSubLabel: string;
}

const STYLES: Record<BarMode, ModeStyle> = {
  gold: {
    barColor: 0xc98a2b,
    coinColor: 0xd99030,
    chainColor: 0xe89020,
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
    weight: "100 g",
    coinFaceLabel: "1 OZ FINE GOLD",
    coinFaceSubLabel: "AU · 999.9"
  },
  silver: {
    barColor: 0xd9d9d9,
    coinColor: 0xcfcfcf,
    chainColor: 0xdadada,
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
    weight: "100 g",
    coinFaceLabel: "1 OZ FINE SILVER",
    coinFaceSubLabel: "AG · 999.0"
  }
};

function buildBar({
  L = 2.3,
  W = 1.05,
  H = 0.32,
  taperL = 0.1,
  taperW = 0.075,
  bevel = 0.065,
  cornerR = 0.085,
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
      uvs[(r * N + i) * 2] = s * 0.1;
      uvs[(r * N + i) * 2 + 1] = yNorm;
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
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, W, H);

  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 220; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 20 + Math.random() * 160;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = Math.random() > 0.5 ? "#4a4a4a" : "#b0b0b0";
    ctx.lineWidth = 0.5 + Math.random() * 1.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 40 + Math.random() * 190;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = "#2a2a2a";
    ctx.lineWidth = 0.7 + Math.random() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.65;
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 1 + Math.random() * 4;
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
  const CX = W / 2 + 50;
  ctx.font = '800 85px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.metalLabel, CX, 130);
  ctx.font = '900 170px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.purity, CX, 280);
  ctx.font = '700 70px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.weight, CX, 395);
  ctx.font = '600 38px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.serial, CX, 460);
  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 7;
  ctx.strokeRect(160, 50, W - 220, H - 100);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

function makeRough(style: ModeStyle) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  ctx.fillStyle = "#b4b4b4";
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 14; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 90 + Math.random() * 190;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = Math.random() > 0.5;
    const v = bright ? "rgba(210,210,210,0.35)" : "rgba(110,110,110,0.32)";
    g.addColorStop(0, v);
    g.addColorStop(1, "rgba(180,180,180,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  for (let i = 0; i < 10; i++) {
    const x = 50 + Math.random() * (W - 100);
    const y = 50 + Math.random() * (H - 100);
    const rx = 30 + Math.random() * 70;
    const ry = 18 + Math.random() * 35;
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

  ctx.globalAlpha = 0.1;
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 4 + Math.random() * 35;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = Math.random() > 0.5 ? "#f0f0f0" : "#606060";
    ctx.lineWidth = 0.3 + Math.random() * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.2;
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 40 + Math.random() * 130;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = Math.random() > 0.5 ? "#ffffff" : "#4a4a4a";
    ctx.lineWidth = 0.7 + Math.random() * 1.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.34;
  for (let i = 0; i < 12; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 60 + Math.random() * 200;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.0 + Math.random() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.globalAlpha = 1.0;

  ctx.fillStyle = "rgba(220,220,220,0.18)";
  ctx.fillRect(0, 0, W, 40);
  ctx.fillRect(0, H - 40, W, 40);
  ctx.fillRect(0, 0, 40, H);
  ctx.fillRect(W - 40, 0, 40, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5a5a5a";
  const CX = W / 2 + 50;
  ctx.font = '800 85px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.metalLabel, CX, 130);
  ctx.font = '900 170px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.purity, CX, 280);
  ctx.font = '700 70px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.weight, CX, 395);
  ctx.font = '600 38px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.serial, CX, 460);
  ctx.strokeStyle = "#6a6a6a";
  ctx.lineWidth = 7;
  ctx.strokeRect(160, 50, W - 220, H - 100);

  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 16;
  return t;
}

function makeColorMap(style: ModeStyle) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const W = c.width;
  const H = c.height;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 10; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 100 + Math.random() * 210;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, style.warmTint);
    g.addColorStop(1, style.warmTint.replace(/0\.\d+\)$/, "0)"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 6; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 90 + Math.random() * 180;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, style.coolTint);
    g.addColorStop(1, style.coolTint.replace(/0\.\d+\)$/, "0)"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.globalAlpha = 0.18;
  for (let i = 0; i < 35; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 10 + Math.random() * 40;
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

function makeCoinFaceBump(style: ModeStyle) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#b0b0b0";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(256, 256, 235, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#5a5a5a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#2a2a2a";
  ctx.beginPath();
  const cx = 256;
  const cy = 260;
  const R = 100;
  const r = 41;
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? R : r;
    const x = cx + Math.cos(ang) * rr;
    const y = cy + Math.sin(ang) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3a3a3a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'bold 32px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.coinFaceLabel, 256, 65);
  ctx.font = '600 25px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(style.coinFaceSubLabel, 256, 450);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

function buildCoinGeometry() {
  const radius = 0.42;
  const height = 0.075;
  const ridges = 60;
  const ridgeDepth = 0.009;
  const radialSeg = ridges * 3;
  const g = new THREE.CylinderGeometry(radius, radius, height, radialSeg, 1, false);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.05) continue;
    const theta = Math.atan2(z, x);
    const ripple = (Math.cos(theta * ridges) + 1) * 0.5;
    const newR = r + ripple * ridgeDepth;
    pos.setX(i, Math.cos(theta) * newR);
    pos.setZ(i, Math.sin(theta) * newR);
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

interface TableauItem {
  type: "coin" | "ring";
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

function buildTableau(): TableauItem[] {
  function stack(
    cx: number,
    cz: number,
    count: number,
    opts: { baseY?: number; dh?: number; jitter?: number; tilt?: number } = {}
  ): TableauItem[] {
    const baseY = opts.baseY ?? -1.56;
    const dh = opts.dh ?? 0.072;
    const jitter = opts.jitter ?? 0.03;
    const tilt = opts.tilt ?? 0.04;
    const list: TableauItem[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        type: "coin",
        pos: [
          cx + (Math.random() - 0.5) * jitter * 2,
          baseY + i * dh,
          cz + (Math.random() - 0.5) * jitter * 2
        ],
        rot: [
          (Math.random() - 0.5) * tilt * 2,
          Math.random() * Math.PI * 2,
          (Math.random() - 0.5) * tilt * 2
        ],
        scale: 0.94 + Math.random() * 0.12
      });
    }
    return list;
  }
  return [
    ...stack(1.15, 0.65, 6),
    ...stack(-1.1, 0.6, 5),
    ...stack(1.1, -0.7, 7),
    ...stack(-1.2, -0.6, 5),
    ...stack(0.0, 1.35, 4, { tilt: 0.06 }),
    { type: "coin", pos: [1.85, -1.55, 0.1], rot: [0.05, 0.3, 0.1], scale: 1.0 },
    { type: "coin", pos: [1.95, -1.48, -0.1], rot: [0.55, 1.0, -0.35], scale: 0.95 },
    { type: "coin", pos: [-1.85, -1.55, -0.15], rot: [-0.05, -0.5, 0.05], scale: 1.02 },
    { type: "coin", pos: [-1.95, -1.48, 0.1], rot: [0.45, -1.3, 0.3], scale: 0.96 },
    { type: "coin", pos: [0.95, -1.32, -0.95], rot: [0.85, 0.4, -0.1], scale: 0.96 },
    { type: "coin", pos: [-0.95, -1.32, 0.95], rot: [-0.85, -0.4, 0.1], scale: 0.96 },
    { type: "ring", pos: [-0.55, -1.54, 1.4], rot: [0.0, 0.0, 0.0], scale: 1.15 },
    { type: "ring", pos: [1.65, -1.5, -0.1], rot: [0.15, 0.5, -0.05], scale: 1.0 },
    { type: "ring", pos: [-1.65, -1.48, 0.1], rot: [-0.05, -0.3, 0.05], scale: 0.95 },
    { type: "ring", pos: [0.5, -1.5, -1.45], rot: [0.0, 1.0, 0.0], scale: 0.9 }
  ];
}

function makeChain(
  curvePoints: [number, number, number][],
  material: THREE.Material,
  opts: { linkRadius?: number; tubeRadius?: number; linkCount?: number; closed?: boolean } = {}
) {
  const linkR = opts.linkRadius ?? 0.085;
  const tubeR = opts.tubeRadius ?? 0.022;
  const linkN = opts.linkCount ?? 110;
  const closed = opts.closed ?? true;

  const curve = new THREE.CatmullRomCurve3(
    curvePoints.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    closed,
    "catmullrom",
    0.5
  );

  const linkGeo = new THREE.TorusGeometry(linkR, tubeR, 8, 18);
  const mesh = new THREE.InstancedMesh(linkGeo, material, linkN);
  const dummy = new THREE.Object3D();
  const worldY = new THREE.Vector3(0, 1, 0);
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const z0 = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i < linkN; i++) {
    const t = closed ? i / linkN : i / Math.max(1, linkN - 1);
    const pos = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    v0.crossVectors(tangent, worldY);
    if (v0.lengthSq() < 1e-4) v0.set(1, 0, 0);
    else v0.normalize();
    v1.crossVectors(tangent, v0).normalize();
    const linkAxis = i % 2 === 0 ? v0 : v1;
    dummy.position.copy(pos);
    dummy.quaternion.setFromUnitVectors(z0, linkAxis);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return { mesh, linkGeo };
}

interface BuiltScene {
  barPivot: THREE.Group;
  tilt: THREE.Group;
  disposables: { dispose: () => void }[];
}

function buildScene(mode: BarMode): BuiltScene {
  const style = STYLES[mode];
  const disposables: { dispose: () => void }[] = [];

  // ---- bar ----
  const barGeo = buildBar();
  disposables.push(barGeo);
  const stampTex = makeStampBump(style);
  const roughTex = makeRough(style);
  const colorTex = makeColorMap(style);
  disposables.push(stampTex, roughTex, colorTex);
  const barMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(style.barColor),
    metalness: 1.0,
    roughness: 0.35,
    envMapIntensity: style.envIntensity,
    clearcoat: 0.3,
    clearcoatRoughness: 0.18,
    reflectivity: 1.0,
    side: THREE.DoubleSide,
    map: colorTex,
    roughnessMap: roughTex,
    bumpMap: stampTex,
    bumpScale: 1.2
  });
  disposables.push(barMat);
  const bar = new THREE.Mesh(barGeo, barMat);

  const barPivot = new THREE.Group();
  bar.rotation.z = Math.PI / 2;
  bar.position.y = -0.41;
  const tilt = new THREE.Group();
  tilt.rotation.x = 0.08;
  tilt.rotation.z = -0.05;
  tilt.position.y = 1.05;
  barPivot.add(bar);

  // ---- coins + rings ----
  const coinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(style.coinColor),
    metalness: 1.0,
    roughness: 0.26,
    envMapIntensity: style.envIntensity + 0.3,
    clearcoat: 0.35,
    clearcoatRoughness: 0.14,
    reflectivity: 1.0
  });
  disposables.push(coinMat);
  const coinFaceTex = makeCoinFaceBump(style);
  disposables.push(coinFaceTex);
  const coinFaceMat = coinMat.clone();
  coinFaceMat.bumpMap = coinFaceTex;
  coinFaceMat.bumpScale = 0.5;
  disposables.push(coinFaceMat);

  const sharedCoinGeo = buildCoinGeometry();
  disposables.push(sharedCoinGeo);
  const ringGeo = new THREE.TorusGeometry(0.5, 0.075, 16, 48);
  ringGeo.rotateX(Math.PI / 2);
  disposables.push(ringGeo);

  for (const it of buildTableau()) {
    let mesh: THREE.Mesh;
    if (it.type === "coin") {
      mesh = new THREE.Mesh(sharedCoinGeo, [coinMat, coinFaceMat, coinFaceMat]);
    } else {
      mesh = new THREE.Mesh(ringGeo, coinMat);
    }
    mesh.position.set(it.pos[0], it.pos[1], it.pos[2]);
    mesh.rotation.set(it.rot[0], it.rot[1], it.rot[2]);
    mesh.scale.setScalar(it.scale);
    barPivot.add(mesh);
  }

  // ---- chains ----
  const chainMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(style.chainColor),
    metalness: 1.0,
    roughness: 0.22,
    envMapIntensity: style.envIntensity + 0.4,
    clearcoat: 0.3,
    clearcoatRoughness: 0.1,
    reflectivity: 1.0
  });
  disposables.push(chainMat);

  const chainCurvePoints: [number, number, number][] = [
    [-2.05, -1.42, 0.45],
    [-1.2, -1.3, 1.3],
    [-0.1, -1.2, 1.65],
    [1.1, -1.28, 1.4],
    [1.9, -1.38, 0.7],
    [2.2, -1.46, 0.0],
    [2.0, -1.5, -0.75],
    [1.3, -1.5, -1.4],
    [0.1, -1.52, -1.65],
    [-1.1, -1.5, -1.4],
    [-1.85, -1.45, -0.7],
    [-2.2, -1.4, 0.0]
  ];
  const chain1 = makeChain(chainCurvePoints, chainMat, { linkCount: 78, linkRadius: 0.085, tubeRadius: 0.022 });
  disposables.push(chain1.linkGeo);
  barPivot.add(chain1.mesh);

  const chainCurve2: [number, number, number][] = [
    [-1.6, -1.4, 0.95],
    [-0.8, -1.3, 1.3],
    [0.1, -1.2, 1.5],
    [1.0, -1.3, 1.25],
    [1.7, -1.4, 0.85]
  ];
  const chain2 = makeChain(chainCurve2, chainMat, {
    linkCount: 32,
    linkRadius: 0.08,
    tubeRadius: 0.02,
    closed: false
  });
  disposables.push(chain2.linkGeo);
  barPivot.add(chain2.mesh);

  tilt.add(barPivot);
  return { barPivot, tilt, disposables };
}

export default function PreciousBar({ mode, onToggle }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const builtRef = useRef<BuiltScene | null>(null);
  const lightsRef = useRef<{ rim: THREE.SpotLight; rect1: THREE.RectAreaLight; rect2: THREE.RectAreaLight; ambient: THREE.AmbientLight } | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const style = STYLES[mode];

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
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 200);
    camera.position.set(0, 2.0, 8.4);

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
    const rim = new THREE.SpotLight(style.rim, 1.5, 20, Math.PI / 6, 0.5, 1.2);
    rim.position.set(2, 4, -5);
    scene.add(rim);
    scene.add(rim.target);
    const rectLight1 = new THREE.RectAreaLight(style.warmGlow, 4, 6, 2);
    rectLight1.position.set(-3, 5, 2);
    rectLight1.lookAt(0, 0, 0);
    scene.add(rectLight1);
    const rectLight2 = new THREE.RectAreaLight(style.coolGlow, 2, 5, 2);
    rectLight2.position.set(3, 3, 3);
    rectLight2.lookAt(0, 0, 0);
    scene.add(rectLight2);
    const ambient = new THREE.AmbientLight(style.ambient, 0.15);
    scene.add(ambient);
    lightsRef.current = { rim, rect1: rectLight1, rect2: rectLight2, ambient };

    const built = buildScene(mode);
    builtRef.current = built;
    scene.add(built.tilt);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.55, 0);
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
      const pivot = builtRef.current?.barPivot;
      if (autoRotate && pivot) pivot.rotation.y += dt * 0.6;
      camera.position.y = 2.0 + Math.sin(clock.elapsedTime * 0.25) * 0.06;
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
      builtRef.current?.disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
      builtRef.current = null;
      sceneRef.current = null;
      lightsRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    const built = builtRef.current;
    const lights = lightsRef.current;
    if (!scene || !built || !lights) return;

    scene.remove(built.tilt);
    built.disposables.forEach((d) => d.dispose());

    const next = buildScene(mode);
    builtRef.current = next;
    scene.add(next.tilt);

    const style = STYLES[mode];
    lights.rim.color.setHex(style.rim);
    lights.rect1.color.setHex(style.warmGlow);
    lights.rect2.color.setHex(style.coolGlow);
    lights.ambient.color.setHex(style.ambient);
  }, [mode]);

  return <div ref={mountRef} className="precious-bar-stage" />;
}
