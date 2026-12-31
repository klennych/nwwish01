"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";
import {
  buildPlanetTextures,
  SOLAR_SPECS,
  type PlanetTextureBundle,
  type SolarPlanetSpec,
} from "@/lib/solarPlanets3D";
import { useExperience } from "./ExperienceProvider";

function getSpecForPath(pathname: string): SolarPlanetSpec {
  return SOLAR_SPECS[pathname] ?? SOLAR_SPECS["/welcome"];
}

function createPlanetGlowTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 128);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
  grad.addColorStop(0.38, "rgba(255, 255, 255, 0.34)");
  grad.addColorStop(0.7, "rgba(255, 255, 255, 0.08)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSoftStarTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 252, 238, 1)");
  grad.addColorStop(0.25, "rgba(246, 230, 180, 0.85)");
  grad.addColorStop(0.6, "rgba(212, 175, 55, 0.25)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function StarfieldCanvas({
  intensity = 1,
  className = "",
}: {
  intensity?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const isAdminStudio =
    pathname.startsWith("/admin") && !pathname.startsWith("/admin/site");
  const { bundle, warpTrigger } = useExperience();

  const warpStartRef = useRef<number | null>(null);
  const arrivalStartRef = useRef<number | null>(null);
  const applyWorldRef = useRef<((path: string) => void) | null>(null);
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
    if (warpTrigger > 0) {
      warpStartRef.current = performance.now();
    }
  }, [warpTrigger]);

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      warpStartRef.current = null;
      applyWorldRef.current?.(pathname);
      arrivalStartRef.current = performance.now();
    }
  }, [pathname]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || isAdminStudio) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animLevel = bundle.content.website.animationLevel;

    if (prefersReduced || animLevel === "reduced") {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const isMobile = window.innerWidth < 768;
    const lowCores =
      typeof navigator !== "undefined" &&
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4;

    const dprCap = isMobile || lowCores ? 1.35 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.pointerEvents = "none";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      56,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 5;

    // Real 3-point celestial sunlight + deep space ambient fill
    const sunLight = new THREE.DirectionalLight(0xfff4dd, 3.2);
    sunLight.position.set(-14, 9, 12);
    scene.add(sunLight);

    const ambientLight = new THREE.AmbientLight(0x1f3266, 0.52);
    scene.add(ambientLight);

    const rimLight = new THREE.DirectionalLight(0x6c96ff, 0.45);
    rimLight.position.set(10, -8, -10);
    scene.add(rimLight);

    // Starfield
    const baseCount = animLevel === "balanced" ? 550 : 950;
    const count = Math.round((isMobile || lowCores ? baseCount * 0.5 : baseCount) * intensity);
    const texture = createSoftStarTexture();

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const goldColor = new THREE.Color("#f3d574");
    const ivoryColor = new THREE.Color("#f5f1e8");
    const royalBlue = new THREE.Color("#93b4ff");

    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 28;
      positions[i3 + 1] = (Math.random() - 0.5) * 18;
      positions[i3 + 2] = (Math.random() - 0.5) * 18 - 2;

      const roll = Math.random();
      const c = roll < 0.45 ? goldColor : roll < 0.85 ? ivoryColor : royalBlue;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.14 : 0.11,
      map: texture ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // --- High-Resolution PBR 3D Solar System Planets ---
    const planetRoot = new THREE.Group();
    scene.add(planetRoot);

    const planetGroup = new THREE.Group();
    planetRoot.add(planetGroup);

    const disposables: Array<{ dispose: () => void }> = [];
    const textureCache = new Map<string, PlanetTextureBundle>();
    const getTextures = (name: string): PlanetTextureBundle => {
      let cached = textureCache.get(name);
      if (!cached) {
        cached = buildPlanetTextures(name);
        textureCache.set(name, cached);
        disposables.push(cached.map);
        if (cached.bumpMap) disposables.push(cached.bumpMap);
        if (cached.roughnessMap) disposables.push(cached.roughnessMap);
        if (cached.cloudMap) disposables.push(cached.cloudMap);
        if (cached.ringMap) disposables.push(cached.ringMap);
      }
      return cached;
    };

    // Pre-build Moon texture + initial chapter planet textures
    const moonTextures = getTextures("Moon");
    const radius = isMobile ? 1.15 : 1.72;

    const planetGeo = new THREE.SphereGeometry(radius, 64, 64);
    const planetPbrMat = new THREE.MeshStandardMaterial({
      roughness: 0.78,
      metalness: 0.05,
    });
    const sunSelfLitMat = new THREE.MeshBasicMaterial();
    const planetMesh = new THREE.Mesh<THREE.SphereGeometry, THREE.Material>(
      planetGeo,
      planetPbrMat
    );
    planetGroup.add(planetMesh);
    disposables.push(planetGeo, planetPbrMat, sunSelfLitMat);

    // Separate rotating 3D Cloud Sphere (for Earth)
    const cloudGeo = new THREE.SphereGeometry(radius * 1.022, 64, 64);
    const cloudMat = new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.92,
      roughness: 0.9,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    planetGroup.add(cloudMesh);
    disposables.push(cloudGeo, cloudMat);

    // Soft diffused radial corona/atmosphere glow sprite (no hard geometric circle border)
    const glowTex = createPlanetGlowTexture();
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex ?? undefined,
      color: new THREE.Color("#4da6ff"),
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glowSprite = new THREE.Sprite(glowMat);
    glowSprite.scale.setScalar(radius * 3.4);
    planetGroup.add(glowSprite);
    if (glowTex) disposables.push(glowTex);
    disposables.push(glowMat);

    // Concentric UV-Mapped 3D Saturn Rings
    const rInner = isMobile ? 1.52 : 2.22;
    const rOuter = isMobile ? 2.75 : 4.05;
    const ringGeo = new THREE.RingGeometry(rInner, rOuter, 96);
    // Remap UVs radially (u = 0 at inner edge .. 1 at outer edge) for crisp concentric ring bands
    const ringPos = ringGeo.attributes.position;
    const ringUv = ringGeo.attributes.uv;
    for (let i = 0; i < ringPos.count; i += 1) {
      const vx = ringPos.getX(i);
      const vy = ringPos.getY(i);
      const dist = Math.hypot(vx, vy);
      const radialU = (dist - rInner) / (rOuter - rInner);
      ringUv.setXY(i, radialU, 0.5);
    }
    ringUv.needsUpdate = true;

    const ringMat = new THREE.MeshStandardMaterial({
      transparent: true,
      roughness: 0.7,
      metalness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2 - 0.14;
    planetGroup.add(ringMesh);
    disposables.push(ringGeo, ringMat);

    // Real Cratered 3D Moon
    const moonGeo = new THREE.SphereGeometry(isMobile ? 0.24 : 0.36, 36, 36);
    const moonMat = new THREE.MeshStandardMaterial({
      map: moonTextures.map,
      bumpMap: moonTextures.bumpMap,
      bumpScale: 0.05,
      roughness: 0.92,
      metalness: 0.02,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    planetGroup.add(moonMesh);
    disposables.push(moonGeo, moonMat);

    const applyWorld = (path: string) => {
      const spec = getSpecForPath(path);
      const tex = getTextures(spec.name);
      const pos = isMobile ? spec.posMobile : spec.posDesktop;

      planetGroup.position.set(pos[0], pos[1], pos[2]);
      planetGroup.rotation.z = spec.tiltZ;
      planetGroup.rotation.x = spec.tiltX;
      planetGroup.scale.setScalar(spec.scale);

      if (spec.isStar) {
        sunSelfLitMat.map = tex.map;
        sunSelfLitMat.needsUpdate = true;
        planetMesh.material = sunSelfLitMat;
      } else {
        planetPbrMat.map = tex.map;
        planetPbrMat.bumpMap = tex.bumpMap ?? null;
        planetPbrMat.bumpScale = spec.name === "Mars" ? 0.12 : spec.name === "Earth" ? 0.08 : 0.03;
        planetPbrMat.roughnessMap = tex.roughnessMap ?? null;
        planetPbrMat.roughness = spec.name === "Earth" ? 0.9 : 0.82;
        planetPbrMat.needsUpdate = true;
        planetMesh.material = planetPbrMat;
      }

      if (tex.cloudMap) {
        cloudMat.map = tex.cloudMap;
        cloudMat.needsUpdate = true;
        cloudMesh.visible = true;
      } else {
        cloudMesh.visible = false;
      }

      glowMat.color.set(spec.atmosphereColor);
      glowMat.opacity = spec.isStar ? 0.85 : Math.min(0.6, spec.atmosphereIntensity * 0.65);
      glowSprite.scale.setScalar(spec.isStar ? radius * 3.8 : radius * 3.1);

      if (spec.hasRing && tex.ringMap) {
        ringMat.map = tex.ringMap;
        ringMat.needsUpdate = true;
        ringMesh.visible = true;
      } else {
        ringMesh.visible = false;
      }

      moonMesh.visible = spec.showMoon;
    };

    applyWorldRef.current = applyWorld;
    applyWorld(prevPathRef.current);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.4;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.25;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;
      const elapsed = clock.getElapsedTime();
      points.rotation.y = elapsed * 0.018 + pointerX * 0.3;
      points.rotation.x = Math.sin(elapsed * 0.09) * 0.04 - pointerY * 0.3;

      planetMesh.rotation.y = elapsed * 0.065;
      if (cloudMesh.visible) {
        cloudMesh.rotation.y = elapsed * 0.085;
      }
      moonMesh.rotation.y = elapsed * 0.1;

      const orbitRadius = isMobile ? 2.65 : 3.95;
      moonMesh.position.set(
        Math.cos(elapsed * 0.32) * orbitRadius,
        Math.sin(elapsed * 0.32) * 0.42,
        Math.sin(elapsed * 0.32) * orbitRadius
      );

      planetRoot.position.x += (-pointerX * 1.4 - planetRoot.position.x) * 0.04;
      planetRoot.position.y += (pointerY * 1.1 - planetRoot.position.y) * 0.04;

      if (warpStartRef.current !== null) {
        const warpMs = performance.now() - warpStartRef.current;
        const flyDuration = 950;
        const p = Math.min(1, warpMs / flyDuration);
        const eased = p * p * (2.2 - 1.2 * p);
        planetRoot.position.z = eased * 32;
        points.position.z = eased * 18;
        const targetFov = 56 + eased * 24;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
        }
      } else if (arrivalStartRef.current !== null) {
        const arrMs = performance.now() - arrivalStartRef.current;
        const arrDuration = 900;
        if (arrMs < arrDuration) {
          const ap = arrMs / arrDuration;
          const easeOut = 1 - Math.pow(1 - ap, 3);
          planetRoot.position.z = (1 - easeOut) * -22;
          points.position.z = (1 - easeOut) * -10;
          camera.fov = 56 + (1 - easeOut) * 14;
          camera.updateProjectionMatrix();
        } else {
          planetRoot.position.z = 0;
          points.position.z = 0;
          if (camera.fov !== 56) {
            camera.fov = 56;
            camera.updateProjectionMatrix();
          }
          arrivalStartRef.current = null;
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      applyWorldRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      texture?.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [bundle.content.website.animationLevel, intensity, isAdminStudio]);

  if (isAdminStudio) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% 10%, rgba(34, 68, 158, 0.42) 0%, rgba(14, 27, 74, 0.52) 44%, rgba(4, 8, 22, 0.96) 100%)",
        }}
      />
      <div
        className="animate-cloud-slow absolute -left-[15%] top-[18%] h-[420px] w-[70%] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(59, 102, 212, 0.32) 0%, rgba(212, 175, 55, 0.12) 45%, transparent 72%)",
        }}
      />
      <div
        className="animate-cloud-reverse absolute -right-[12%] bottom-[8%] h-[440px] w-[68%] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(212, 175, 55, 0.2) 0%, rgba(29, 59, 148, 0.28) 48%, transparent 75%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 20% 30%, #f6e6b4 100%, transparent), radial-gradient(1px 1px at 70% 20%, #ffffff 100%, transparent), radial-gradient(1.5px 1.5px at 42% 72%, #d4af37 100%, transparent), radial-gradient(1px 1px at 84% 64%, #f6e6b4 100%, transparent)",
        }}
      />
    </div>
  );
}
