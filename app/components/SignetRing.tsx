"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function makeCanvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function buildEngravingTextures(size = 2048) {
  return new Promise<{
    bumpTex: THREE.CanvasTexture;
    roughTex: THREE.CanvasTexture;
  }>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = reject;
    img.onload = () => {
      const bumpC = makeCanvas(size);
      const roughC = makeCanvas(size);
      const b = bumpC.getContext("2d")!;
      const r = roughC.getContext("2d")!;

      b.fillStyle = "#909090";
      b.fillRect(0, 0, size, size);
      r.fillStyle = "#1d1d1d";
      r.fillRect(0, 0, size, size);

      const inset = size * 0.075;
      const fSize = size - inset * 2;
      const fR = size * 0.12;
      b.fillStyle = "#2a2a2a";
      roundRect(b, inset, inset, fSize, fSize, fR);
      b.fill();
      r.fillStyle = "#c8c8c8";
      roundRect(r, inset, inset, fSize, fSize, fR);
      r.fill();

      const scratch = makeCanvas(size);
      const sc = scratch.getContext("2d")!;
      const pad = size * 0.1;
      const drawSize = size - pad * 2;
      sc.drawImage(img, pad, pad, drawSize, drawSize);
      const data = sc.getImageData(0, 0, size, size).data;

      const lineCanvas = makeCanvas(size);
      const lc = lineCanvas.getContext("2d")!;
      const lineImg = lc.createImageData(size, size);
      const ld = lineImg.data;
      for (let i = 0; i < data.length; i += 4) {
        const Y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        const m = Math.max(0, Math.min(1, (Y - 60) / 70));
        ld[i] = 255;
        ld[i + 1] = 255;
        ld[i + 2] = 255;
        ld[i + 3] = Math.round(m * 255);
      }
      lc.putImageData(lineImg, 0, 0);
      b.globalAlpha = 1.0;
      b.drawImage(lineCanvas, 0, 0);

      const rLineCanvas = makeCanvas(size);
      const rlc = rLineCanvas.getContext("2d")!;
      const rlImg = rlc.createImageData(size, size);
      const rld = rlImg.data;
      for (let i = 0; i < data.length; i += 4) {
        const Y = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        const m = Math.max(0, Math.min(1, (Y - 60) / 70));
        rld[i] = 10;
        rld[i + 1] = 10;
        rld[i + 2] = 10;
        rld[i + 3] = Math.round(m * 255);
      }
      rlc.putImageData(rlImg, 0, 0);
      r.drawImage(rLineCanvas, 0, 0);

      const bumpTex = new THREE.CanvasTexture(bumpC);
      const roughTex = new THREE.CanvasTexture(roughC);
      for (const t of [bumpTex, roughTex]) {
        t.anisotropy = 16;
        t.colorSpace = THREE.NoColorSpace;
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
      }
      resolve({ bumpTex, roughTex });
    };
    img.src = "/assets/jb-logo-source.png";
  });
}

function buildBand() {
  const innerRadius = 8.6;
  const segments = 384;
  const csSegments = 80;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * Math.PI * 2;
    const topness = (Math.cos(angle) + 1) / 2;
    const tShoulder = Math.pow(topness, 1.5);

    const radialThick = THREE.MathUtils.lerp(1.95, 4.7, tShoulder);
    const axialHalfW = THREE.MathUtils.lerp(2.55, 7.4, tShoulder);

    const centerR = innerRadius + radialThick / 2;
    const cx = Math.sin(angle) * centerR;
    const cy = Math.cos(angle) * centerR;
    const rx = Math.sin(angle);
    const ry = Math.cos(angle);

    for (let j = 0; j <= csSegments; j++) {
      const u = j / csSegments;
      const phi = u * Math.PI * 2;
      const cP = Math.cos(phi);
      const sP = Math.sin(phi);

      const innerSquishR = cP < 0 ? 0.62 : 1.0;
      const innerSquishA = cP < 0 ? 0.85 : 1.0;
      const radialOff = (radialThick / 2) * cP * innerSquishR;
      const axialOff = axialHalfW * sP * innerSquishA;

      positions.push(cx + radialOff * rx, cy + radialOff * ry, axialOff);
      uvs.push(t, u);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < csSegments; j++) {
      const a = i * (csSegments + 1) + j;
      const b = a + 1;
      const c = (i + 1) * (csSegments + 1) + j;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function cushionShape(width: number, height: number, cornerR: number) {
  const w2 = width / 2;
  const h2 = height / 2;
  const s = new THREE.Shape();
  s.moveTo(-w2 + cornerR, -h2);
  s.lineTo(w2 - cornerR, -h2);
  s.quadraticCurveTo(w2, -h2, w2, -h2 + cornerR);
  s.lineTo(w2, h2 - cornerR);
  s.quadraticCurveTo(w2, h2, w2 - cornerR, h2);
  s.lineTo(-w2 + cornerR, h2);
  s.quadraticCurveTo(-w2, h2, -w2, h2 - cornerR);
  s.lineTo(-w2, -h2 + cornerR);
  s.quadraticCurveTo(-w2, -h2, -w2 + cornerR, -h2);
  return s;
}

function buildHead() {
  const width = 13.4;
  const height = 13.6;
  const depth = 2.65;
  const cornerR = 3.2;
  const bevel = 0.32;
  const shape = cushionShape(width, height, cornerR);

  const uvGen = {
    generateTopUV(
      _geometry: THREE.ExtrudeGeometry,
      vertices: number[],
      ia: number,
      ib: number,
      ic: number
    ) {
      const ax = vertices[ia * 3];
      const ay = vertices[ia * 3 + 1];
      const bx = vertices[ib * 3];
      const by = vertices[ib * 3 + 1];
      const cx = vertices[ic * 3];
      const cy = vertices[ic * 3 + 1];
      const W = width;
      const H = height;
      return [
        new THREE.Vector2((ax + W / 2) / W, (ay + H / 2) / H),
        new THREE.Vector2((bx + W / 2) / W, (by + H / 2) / H),
        new THREE.Vector2((cx + W / 2) / W, (cy + H / 2) / H)
      ];
    },
    generateSideWallUV() {
      return [
        new THREE.Vector2(0.02, 0.02),
        new THREE.Vector2(0.03, 0.02),
        new THREE.Vector2(0.03, 0.03),
        new THREE.Vector2(0.02, 0.03)
      ];
    }
  };

  const g = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: 0,
    bevelSegments: 6,
    curveSegments: 24,
    UVGenerator: uvGen as unknown as THREE.UVGenerator
  });

  g.rotateX(-Math.PI / 2);
  return g;
}

export default function SignetRing() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const initW = container.clientWidth || 600;
    const initH = container.clientHeight || 600;
    renderer.setSize(initW, initH);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;
    renderer.setClearColor(0x000000, 0);

    const camera = new THREE.PerspectiveCamera(32, initW / initH, 0.1, 500);
    camera.position.set(0, 7, 38);
    camera.lookAt(0, 8, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const keyLight = new THREE.DirectionalLight(0xfff3d8, 1.7);
    keyLight.position.set(14, 22, 18);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc8d6f0, 0.55);
    fillLight.position.set(-16, 8, 12);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff5cf, 1.0);
    rimLight.position.set(-2, -6, -20);
    scene.add(rimLight);

    const ambient = new THREE.AmbientLight(0xffffff, 0.15);
    scene.add(ambient);

    const headGeo = buildHead();
    const headMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd96b,
      metalness: 1.0,
      roughness: 0.18,
      envMapIntensity: 1.35,
      bumpScale: 0.55,
      clearcoat: 0.4,
      clearcoatRoughness: 0.25
    });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 8.6 + 4.7 / 2 - 0.4;

    const bandGeo = buildBand();
    const bandMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd96b,
      metalness: 1.0,
      roughness: 0.1,
      envMapIntensity: 1.35,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12
    });
    const band = new THREE.Mesh(bandGeo, bandMat);

    const ringGroup = new THREE.Group();
    ringGroup.add(head);
    ringGroup.add(band);
    scene.add(ringGroup);

    let disposed = false;
    buildEngravingTextures(2048)
      .then(({ bumpTex, roughTex }) => {
        if (disposed) {
          bumpTex.dispose();
          roughTex.dispose();
          return;
        }
        headMat.bumpMap = bumpTex;
        headMat.roughnessMap = roughTex;
        headMat.needsUpdate = true;
      })
      .catch(() => {});

    const onResize = () => {
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const findTrack = (el: HTMLElement): HTMLElement => {
      let p: HTMLElement | null = el;
      while (p) {
        if (p.dataset && p.dataset.signetTrack !== undefined) return p;
        p = p.parentElement;
      }
      return el;
    };
    const track = findTrack(container);

    let scrollProgress = 0;
    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const range = Math.max(1, track.offsetHeight - window.innerHeight);
      const t = -rect.top / range;
      scrollProgress = Math.max(0, Math.min(1, t));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let raf = 0;
    const baseTiltX = -0.05;
    const maxTiltX = 1.25;
    let currentTiltX = baseTiltX;
    let currentRotY = 0;

    const tick = () => {
      const t = scrollProgress;
      const eased = t * t * (3 - 2 * t);
      const targetTiltX = baseTiltX + eased * (maxTiltX - baseTiltX);
      const targetRotY = Math.sin(t * Math.PI) * 0.35;
      currentTiltX += (targetTiltX - currentTiltX) * 0.08;
      currentRotY += (targetRotY - currentRotY) * 0.08;
      ringGroup.rotation.x = currentTiltX;
      ringGroup.rotation.y = currentRotY;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(container);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      if (resizeObserver) resizeObserver.disconnect();
      headGeo.dispose();
      bandGeo.dispose();
      headMat.dispose();
      bandMat.dispose();
      if (headMat.bumpMap) headMat.bumpMap.dispose();
      if (headMat.roughnessMap) headMat.roughnessMap.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="signet-ring-3d" aria-hidden="true" />;
}
