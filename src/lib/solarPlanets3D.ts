"use client";

import * as THREE from "three";

export type SolarPlanetKey =
  | "/welcome"
  | "/2026"
  | "/memories"
  | "/my-words"
  | "/countdown"
  | "/celebration"
  | "/signature"
  | "/feedback";

export interface SolarPlanetSpec {
  key: SolarPlanetKey;
  name: string;
  posDesktop: [number, number, number];
  posMobile: [number, number, number];
  scale: number;
  tiltZ: number;
  tiltX: number;
  atmosphereColor: string;
  atmosphereIntensity: number;
  hasRing: boolean;
  showMoon: boolean;
  isStar?: boolean;
}

export const SOLAR_SPECS: Record<string, SolarPlanetSpec> = {
  "/welcome": {
    key: "/welcome",
    name: "Sun",
    posDesktop: [6.0, 2.5, -10.5],
    posMobile: [2.2, 3.3, -10.5],
    scale: 1.15,
    tiltZ: -0.1,
    tiltX: 0.15,
    atmosphereColor: "#ff9e2c",
    atmosphereIntensity: 1.15,
    hasRing: false,
    showMoon: false,
    isStar: true,
  },
  "/2026": {
    key: "/2026",
    name: "Venus",
    posDesktop: [-6.1, 2.4, -10.2],
    posMobile: [-2.2, 3.2, -10.2],
    scale: 1.0,
    tiltZ: 0.12,
    tiltX: 0.18,
    atmosphereColor: "#ffd88a",
    atmosphereIntensity: 0.72,
    hasRing: false,
    showMoon: false,
  },
  "/memories": {
    key: "/memories",
    name: "Earth",
    posDesktop: [6.2, -1.9, -10.2],
    posMobile: [2.3, 3.2, -10.2],
    scale: 1.06,
    tiltZ: -0.41, // Real 23.4 deg axial tilt
    tiltX: 0.2,
    atmosphereColor: "#4da6ff",
    atmosphereIntensity: 0.88,
    hasRing: false,
    showMoon: true,
  },
  "/my-words": {
    key: "/my-words",
    name: "Mars",
    posDesktop: [-6.0, -2.0, -10.3],
    posMobile: [-2.2, 3.2, -10.3],
    scale: 0.96,
    tiltZ: 0.44,
    tiltX: 0.22,
    atmosphereColor: "#ff8855",
    atmosphereIntensity: 0.62,
    hasRing: false,
    showMoon: true,
  },
  "/countdown": {
    key: "/countdown",
    name: "Jupiter",
    posDesktop: [6.2, 2.5, -10.4],
    posMobile: [2.3, 3.3, -10.4],
    scale: 1.24,
    tiltZ: -0.06,
    tiltX: 0.24,
    atmosphereColor: "#f2cda0",
    atmosphereIntensity: 0.55,
    hasRing: false,
    showMoon: true,
  },
  "/celebration": {
    key: "/celebration",
    name: "Saturn",
    posDesktop: [6.3, 2.8, -11.0],
    posMobile: [2.4, 3.5, -11.0],
    scale: 1.05,
    tiltZ: -0.46,
    tiltX: 0.28,
    atmosphereColor: "#f5dc9c",
    atmosphereIntensity: 0.62,
    hasRing: true,
    showMoon: true,
  },
  "/signature": {
    key: "/signature",
    name: "Uranus",
    posDesktop: [-6.1, 2.3, -10.5],
    posMobile: [-2.2, 3.3, -10.5],
    scale: 1.0,
    tiltZ: 1.4,
    tiltX: 0.16,
    atmosphereColor: "#7be0ec",
    atmosphereIntensity: 0.72,
    hasRing: false,
    showMoon: false,
  },
  "/feedback": {
    key: "/feedback",
    name: "Neptune",
    posDesktop: [6.0, 2.4, -10.5],
    posMobile: [2.2, 3.3, -10.5],
    scale: 1.0,
    tiltZ: -0.49,
    tiltX: 0.22,
    atmosphereColor: "#4c7eff",
    atmosphereIntensity: 0.85,
    hasRing: false,
    showMoon: true,
  },
};

// Fast deterministic 3D value noise for seamless spherical equirectangular textures
function hash3(ix: number, iy: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7 + iz * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number, octaves = 5): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    val += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface PlanetTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  ringMap?: THREE.CanvasTexture;
}

export function buildPlanetTextures(name: string): PlanetTextureBundle {
  const w = 512;
  const h = 256;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const colorCtx = colorCanvas.getContext("2d")!;
  const colorImg = colorCtx.createImageData(w, h);

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bumpCtx = bumpCanvas.getContext("2d")!;
  const bumpImg = bumpCtx.createImageData(w, h);

  let roughCanvas: HTMLCanvasElement | undefined;
  let roughCtx: CanvasRenderingContext2D | undefined;
  let roughImg: ImageData | undefined;
  if (name === "Earth") {
    roughCanvas = document.createElement("canvas");
    roughCanvas.width = w;
    roughCanvas.height = h;
    roughCtx = roughCanvas.getContext("2d")!;
    roughImg = roughCtx.createImageData(w, h);
  }

  let cloudCanvas: HTMLCanvasElement | undefined;
  let cloudCtx: CanvasRenderingContext2D | undefined;
  let cloudImg: ImageData | undefined;
  if (name === "Earth") {
    cloudCanvas = document.createElement("canvas");
    cloudCanvas.width = w;
    cloudCanvas.height = h;
    cloudCtx = cloudCanvas.getContext("2d")!;
    cloudImg = cloudCtx.createImageData(w, h);
  }

  for (let py = 0; py < h; py += 1) {
    const v = py / (h - 1);
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let px = 0; px < w; px += 1) {
      const u = px / (w - 1);
      const theta = u * Math.PI * 2;
      const sx = sinPhi * Math.cos(theta);
      const sy = cosPhi;
      const sz = sinPhi * Math.sin(theta);

      const idx = (py * w + px) * 4;
      let r = 128;
      let g = 128;
      let b = 128;
      let bump = 128;

      if (name === "Sun") {
        const gran = fbm3(sx * 7.5, sy * 7.5, sz * 7.5, 5);
        const flare = fbm3(sx * 3.2 + 4.1, sy * 3.2, sz * 3.2, 4);
        const spot = smoothstep(0.26, 0.16, gran);
        const heat = Math.min(1, gran * 0.8 + flare * 0.45);
        r = lerp(230, 255, heat) - spot * 110;
        g = lerp(95, 224, Math.pow(heat, 1.1)) - spot * 80;
        b = lerp(12, 118, Math.pow(heat, 2.2)) - spot * 25;
        bump = gran * 255;
      } else if (name === "Venus") {
        const warp = fbm3(sx * 2.8, sy * 4.5, sz * 2.8, 4);
        const chevron = Math.sin((sy * 10 + warp * 3.2) + Math.abs(sy) * 2.0) * 0.5 + 0.5;
        const swirl = fbm3(sx * 5.2 + warp, sy * 7.0, sz * 5.2, 4);
        const t = chevron * 0.55 + swirl * 0.45;
        r = lerp(178, 250, t);
        g = lerp(126, 224, t);
        b = lerp(68, 162, t);
        bump = t * 180 + 40;
      } else if (name === "Earth") {
        const continent = fbm3(sx * 2.4 + 1.3, sy * 2.4 - 0.8, sz * 2.4 + 2.1, 5);
        const detail = fbm3(sx * 8.0, sy * 8.0, sz * 8.0, 4);
        const polar = smoothstep(0.79, 0.93, Math.abs(sy) + (detail - 0.5) * 0.08);
        const isLand = continent > 0.505;

        if (polar > 0.5) {
          r = 236;
          g = 244;
          b = 252;
          bump = 175;
          if (roughImg) {
            roughImg.data[idx] = 210;
            roughImg.data[idx + 1] = 210;
            roughImg.data[idx + 2] = 210;
            roughImg.data[idx + 3] = 255;
          }
        } else if (isLand) {
          const elev = smoothstep(0.505, 0.78, continent);
          const arid = smoothstep(0.45, 0.75, detail) * (1 - Math.abs(sy) * 0.7);
          // Lush green forests blending into golden-ochre deserts & snowy mountain peaks
          r = lerp(lerp(36, 178, arid), 195, elev * 0.65);
          g = lerp(lerp(112, 152, arid), 182, elev * 0.55);
          b = lerp(lerp(56, 94, arid), 165, elev * 0.45);
          bump = 140 + elev * 115;
          if (roughImg) {
            roughImg.data[idx] = 225;
            roughImg.data[idx + 1] = 225;
            roughImg.data[idx + 2] = 225;
            roughImg.data[idx + 3] = 255;
          }
        } else {
          const shelf = smoothstep(0.34, 0.505, continent);
          r = lerp(10, 28, shelf);
          g = lerp(42, 108, shelf);
          b = lerp(124, 186, shelf);
          bump = 90;
          if (roughImg) {
            // Glossy ocean specular highlight
            roughImg.data[idx] = 58;
            roughImg.data[idx + 1] = 58;
            roughImg.data[idx + 2] = 58;
            roughImg.data[idx + 3] = 255;
          }
        }

        if (cloudImg) {
          const cw = fbm3(sx * 3.8 + 7.2, sy * 4.5, sz * 3.8, 5);
          const alpha = smoothstep(0.52, 0.74, cw) * 235;
          cloudImg.data[idx] = 248;
          cloudImg.data[idx + 1] = 251;
          cloudImg.data[idx + 2] = 255;
          cloudImg.data[idx + 3] = clampByte(alpha);
        }
      } else if (name === "Mars") {
        const terrain = fbm3(sx * 3.1 + 2.5, sy * 3.1, sz * 3.1 + 0.7, 5);
        const craters = fbm3(sx * 10.5, sy * 10.5, sz * 10.5, 4);
        const polar = smoothstep(0.86, 0.96, Math.abs(sy) + (terrain - 0.5) * 0.06);
        if (polar > 0.5) {
          r = 242;
          g = 236;
          b = 232;
          bump = 175;
        } else {
          const t = smoothstep(0.32, 0.72, terrain);
          r = lerp(108, 224, t) - (craters - 0.5) * 35;
          g = lerp(42, 114, t) - (craters - 0.5) * 22;
          b = lerp(24, 66, t) - (craters - 0.5) * 14;
          bump = (terrain * 0.65 + craters * 0.35) * 255;
        }
      } else if (name === "Jupiter") {
        const turb = fbm3(sx * 4.5, sy * 9.0, sz * 4.5, 5);
        const bandVal = Math.sin(sy * 20.0 + turb * 3.0) * 0.5 + 0.5;
        const zone = smoothstep(0.2, 0.85, bandVal);
        r = lerp(164, 240, zone) + (turb - 0.5) * 28;
        g = lerp(96, 214, zone) + (turb - 0.5) * 22;
        b = lerp(62, 178, zone) + (turb - 0.5) * 16;

        // Great Red Spot
        const du = ((u - 0.42 + 1.5) % 1) - 0.5;
        const dv = v - 0.64;
        const spotDist = Math.hypot(du * 1.1, dv * 2.3);
        const spot = smoothstep(0.085, 0.015, spotDist);
        r = lerp(r, 206, spot);
        g = lerp(g, 76, spot);
        b = lerp(b, 48, spot);
        bump = (bandVal * 0.5 + turb * 0.5) * 200;
      } else if (name === "Saturn") {
        const turb = fbm3(sx * 3.0, sy * 7.0, sz * 3.0, 4);
        const band = Math.sin(sy * 22.0 + turb * 1.4) * 0.5 + 0.5;
        r = lerp(196, 244, band);
        g = lerp(162, 222, band);
        b = lerp(112, 174, band);
        bump = band * 160 + 40;
      } else if (name === "Uranus") {
        const turb = fbm3(sx * 2.5, sy * 5.0, sz * 2.5, 4);
        const band = Math.sin(sy * 14.0 + turb * 0.9) * 0.5 + 0.5;
        r = lerp(118, 172, band);
        g = lerp(210, 238, band);
        b = lerp(224, 246, band);
        bump = band * 120 + 60;
      } else if (name === "Neptune") {
        const turb = fbm3(sx * 4.0, sy * 8.0, sz * 4.0, 5);
        const band = Math.sin(sy * 18.0 + turb * 2.1) * 0.5 + 0.5;
        r = lerp(34, 86, band);
        g = lerp(74, 152, band);
        b = lerp(188, 248, band);
        bump = band * 160 + 50;
      } else {
        // Moon
        const c1 = fbm3(sx * 5.0, sy * 5.0, sz * 5.0, 5);
        const c2 = fbm3(sx * 14.0, sy * 14.0, sz * 14.0, 3);
        const m = c1 * 0.7 + c2 * 0.3;
        r = lerp(96, 208, m);
        g = lerp(100, 210, m);
        b = lerp(108, 216, m);
        bump = m * 255;
      }

      colorImg.data[idx] = clampByte(r);
      colorImg.data[idx + 1] = clampByte(g);
      colorImg.data[idx + 2] = clampByte(b);
      colorImg.data[idx + 3] = 255;

      const bByte = clampByte(bump);
      bumpImg.data[idx] = bByte;
      bumpImg.data[idx + 1] = bByte;
      bumpImg.data[idx + 2] = bByte;
      bumpImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  let roughnessMap: THREE.CanvasTexture | undefined;
  if (roughCanvas && roughCtx && roughImg) {
    roughCtx.putImageData(roughImg, 0, 0);
    roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.needsUpdate = true;
  }

  let cloudMap: THREE.CanvasTexture | undefined;
  if (cloudCanvas && cloudCtx && cloudImg) {
    cloudCtx.putImageData(cloudImg, 0, 0);
    cloudMap = new THREE.CanvasTexture(cloudCanvas);
    cloudMap.colorSpace = THREE.SRGBColorSpace;
    cloudMap.needsUpdate = true;
  }

  let ringMap: THREE.CanvasTexture | undefined;
  if (name === "Saturn") {
    const rw = 512;
    const rh = 32;
    const rCanvas = document.createElement("canvas");
    rCanvas.width = rw;
    rCanvas.height = rh;
    const rCtx = rCanvas.getContext("2d")!;
    for (let x = 0; x < rw; x += 1) {
      const t = x / (rw - 1);
      const bands = 0.55 + 0.45 * Math.sin(t * 58) * Math.cos(t * 23);
      const cassini = smoothstep(0.56, 0.59, t) * (1 - smoothstep(0.64, 0.67, t));
      const encke = smoothstep(0.84, 0.855, t) * (1 - smoothstep(0.87, 0.885, t));
      const edge = smoothstep(0.0, 0.08, t) * (1 - smoothstep(0.9, 1.0, t));
      const alpha = edge * (0.25 + 0.65 * bands) * (1 - cassini * 0.88) * (1 - encke * 0.65);

      const cr = clampByte(lerp(186, 248, bands));
      const cg = clampByte(lerp(164, 232, bands));
      const cb = clampByte(lerp(130, 198, bands));
      rCtx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
      rCtx.fillRect(x, 0, 1, rh);
    }
    ringMap = new THREE.CanvasTexture(rCanvas);
    ringMap.colorSpace = THREE.SRGBColorSpace;
    ringMap.needsUpdate = true;
  }

  return { map, bumpMap, roughnessMap, cloudMap, ringMap };
}
