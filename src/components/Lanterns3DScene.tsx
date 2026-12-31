"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import type { LanternSpeed } from "@/lib/types";

function createHaloTexture(): THREE.CanvasTexture | null {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255, 240, 190, 0.95)");
  g.addColorStop(0.28, "rgba(255, 192, 92, 0.45)");
  g.addColorStop(0.65, "rgba(212, 130, 38, 0.12)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes the lower-edge Y coordinate inside the camera frustum at a given Z,
 * so newly launched lanterns immediately appear rising from the visible bottom sky
 * instead of spending seconds off-screen below the viewport.
 *
 * Camera is at (0, -1.5, 22) looking at (0, 12, -30) with 54deg vFOV:
 * pitch = +14.55deg, bottom frustum ray = -12.45deg -> tan(-12.45deg) ~= -0.221.
 */
function getVisibleBottomY(z: number): number {
  const dz = Math.max(4, 22 - z);
  return -1.5 - dz * 0.205;
}

/**
 * Staged launch delay:
 * - First 5: one by one (0.0s, 0.55s, 1.10s, 1.65s, 2.20s)
 * - Next 10: wave of 10 (2.6s .. 3.7s)
 * - Next 20: wave of 20 (4.0s .. 5.4s)
 * - Next 40: wave of 40 (5.7s .. 7.4s)
 * - Remaining: full festival sky swell (7.6s .. 11.5s)
 */
function getStagedReleaseDelay(idx: number, totalCount: number): number {
  if (idx < 5) {
    return idx * 0.55;
  }
  if (idx < 15) {
    return 2.6 + ((idx - 5) / 10) * 1.1;
  }
  if (idx < 35) {
    return 4.0 + ((idx - 15) / 20) * 1.4;
  }
  if (idx < 75) {
    return 5.7 + ((idx - 35) / 40) * 1.7;
  }
  const rest = Math.max(1, totalCount - 75);
  return 7.6 + ((idx - 75) / rest) * 3.9;
}

export function Lanterns3DScene({
  active,
  lanternCount,
  lanternSpeed,
  reduced,
}: {
  active: boolean;
  lanternCount: number;
  lanternSpeed: LanternSpeed;
  reduced: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const horizonGlowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !active) return;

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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile || lowCores ? 1.35 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.pointerEvents = "none";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030612, 0.01);

    const camera = new THREE.PerspectiveCamera(
      54,
      window.innerWidth / window.innerHeight,
      0.1,
      260
    );
    camera.position.set(0, -1.5, 22);
    camera.lookAt(0, 12, -30);

    const baseCount = Math.max(260, Math.min(lanternCount * 3, 680));
    const count = reduced
      ? 60
      : isMobile || lowCores
      ? Math.round(baseCount * 0.55)
      : baseCount;

    // Real 3D faceted rice-paper sky lantern profile (LatheGeometry)
    const profile = [
      new THREE.Vector2(0.01, -0.52),
      new THREE.Vector2(0.28, -0.52),
      new THREE.Vector2(0.36, -0.18),
      new THREE.Vector2(0.46, 0.34),
      new THREE.Vector2(0.34, 0.55),
      new THREE.Vector2(0.0, 0.58),
    ];
    const geometry = new THREE.LatheGeometry(profile, 8);
    geometry.computeVertexNormals();

    const phases = new Float32Array(count);
    const glows = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      phases[i] = Math.random() * Math.PI * 2;
      glows[i] = 0.82 + Math.random() * 0.42;
    }
    geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
    geometry.setAttribute("aGlow", new THREE.InstancedBufferAttribute(glows, 1));

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        attribute float aPhase;
        attribute float aGlow;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying float vPhase;
        varying float vGlow;
        varying float vDepth;

        void main() {
          vUv = uv;
          vPhase = aPhase;
          vGlow = aGlow;

          vec4 mvPos = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          vNormalView = normalize(normalMatrix * mat3(instanceMatrix) * normal);
          vDepth = -mvPos.z;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying float vPhase;
        varying float vGlow;
        varying float vDepth;

        void main() {
          float flicker = 0.88 + 0.12 * sin(uTime * 5.4 + vPhase) * cos(uTime * 3.1 + vPhase * 1.7);

          float h = clamp(vUv.y, 0.0, 1.0);
          vec3 flameColor = vec3(1.0, 0.97, 0.84);
          vec3 midAmber   = vec3(1.0, 0.72, 0.28);
          vec3 topEmber   = vec3(0.76, 0.34, 0.10);

          vec3 baseCol = mix(flameColor, midAmber, smoothstep(0.05, 0.52, h));
          baseCol = mix(baseCol, topEmber, smoothstep(0.48, 0.98, h));

          float facing = abs(vNormalView.z);
          float rimWarmth = mix(0.75, 1.22, pow(facing, 0.65));
          float candleHotspot = smoothstep(0.42, 0.0, h) * (0.65 + 0.4 * facing);

          vec3 finalColor = baseCol * rimWarmth * flicker * vGlow + flameColor * candleHotspot * 0.6;

          float fogFade = exp(-vDepth * 0.008);
          finalColor *= mix(0.48, 1.0, fogFade);

          gl_FragColor = vec4(finalColor, 0.96);
        }
      `,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Crucial: prevent Three.js from frustum-culling dynamic instanced matrices
    mesh.frustumCulled = false;
    scene.add(mesh);

    // Distant high-altitude rising golden lantern specks fade in gradually as waves multiply
    const speckCount = reduced ? 100 : isMobile ? 450 : 950;
    const speckPositions = new Float32Array(speckCount * 3);
    const speckSpeeds = new Float32Array(speckCount);
    for (let i = 0; i < speckCount; i += 1) {
      speckPositions[i * 3] = (Math.random() - 0.5) * 165;
      speckPositions[i * 3 + 1] = -6 + Math.random() * 88;
      speckPositions[i * 3 + 2] = -35 - Math.random() * 115;
      speckSpeeds[i] = 0.7 + Math.random() * 1.4;
    }
    const speckGeom = new THREE.BufferGeometry();
    speckGeom.setAttribute("position", new THREE.BufferAttribute(speckPositions, 3));
    const haloTex = createHaloTexture();
    const speckMat = new THREE.PointsMaterial({
      size: isMobile ? 1.15 : 1.0,
      map: haloTex ?? undefined,
      color: new THREE.Color("#ffd07b"),
      transparent: true,
      opacity: reduced ? 0.85 : 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const specks = new THREE.Points(speckGeom, speckMat);
    specks.frustumCulled = false;
    scene.add(specks);

    const speedFactor =
      lanternSpeed === "slow" ? 0.65 : lanternSpeed === "lively" ? 1.4 : 1.0;

    interface LanternBody {
      x: number;
      y: number;
      z: number;
      vy: number;
      swayAmp: number;
      swayFreq: number;
      swayPhase: number;
      rotY: number;
      rotSpeed: number;
      tiltAmp: number;
      scale: number;
      releaseDelaySec: number;
    }

    const bodies: LanternBody[] = Array.from({ length: count }, (_, idx) => {
      const isLeadOneByOne = idx < 5;
      const isWave10 = idx >= 5 && idx < 15;
      const isWave20 = idx >= 15 && idx < 35;
      const isHero = isLeadOneByOne || (idx >= 35 && Math.random() < 0.04);

      const z = isLeadOneByOne
        ? 3 + Math.random() * 5
        : isWave10
        ? -14 + Math.random() * 18
        : isWave20
        ? -38 + Math.random() * 36
        : isHero
        ? 2 + Math.random() * 9
        : -92 + Math.random() * 98;

      const spreadX = isLeadOneByOne
        ? 11
        : isWave10
        ? 26
        : 16 + (1 - (z + 95) / 110) * 85;

      const bottomVisibleY = getVisibleBottomY(z);
      // Spawn inside the visible bottom sky edge when each lantern releases so it's immediately seen rising
      const startY = reduced
        ? bottomVisibleY + 4 + Math.random() * 48
        : isLeadOneByOne
        ? bottomVisibleY + 1.2 + Math.random() * 0.8
        : bottomVisibleY + 0.4 + Math.random() * 2.2;

      const startX = isLeadOneByOne
        ? (idx - 2) * 2.6 + (Math.random() - 0.5) * 1.1
        : (Math.random() - 0.5) * spreadX * 1.3;

      return {
        x: startX,
        y: startY,
        z,
        vy:
          (isLeadOneByOne
            ? 2.2
            : isWave10
            ? 2.0
            : 1.05 + Math.random() * 1.55) * speedFactor,
        swayAmp: 0.35 + Math.random() * 0.75,
        swayFreq: 0.35 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        rotY: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.28,
        tiltAmp: 0.05 + Math.random() * 0.08,
        scale: isLeadOneByOne
          ? 1.5 + Math.random() * 0.35
          : isHero
          ? 1.4 + Math.random() * 0.45
          : 0.82 + Math.random() * 0.55,
        releaseDelaySec: reduced ? 0 : getStagedReleaseDelay(idx, count),
      };
    });

    const dummy = new THREE.Object3D();
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2.2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 1.2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      material.uniforms.uTime.value = elapsed;

      if (!reduced) {
        speckMat.opacity = smoothstep(3.4, 9.5, elapsed) * 0.85;
        if (horizonGlowRef.current) {
          horizonGlowRef.current.style.opacity = String(
            0.16 + smoothstep(0.0, 7.5, elapsed) * 0.84
          );
        }
      }

      camera.position.x += (pointerX - camera.position.x) * 0.03;
      camera.position.y += (-1.5 - pointerY - camera.position.y) * 0.03;
      camera.lookAt(0, 12, -30);

      for (let i = 0; i < count; i += 1) {
        const b = bodies[i];
        const ageSinceRelease = elapsed - b.releaseDelaySec;

        if (!reduced && ageSinceRelease < 0) {
          dummy.position.set(0, -100, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          continue;
        }

        if (!reduced) {
          b.y += b.vy * dt;
          b.rotY += b.rotSpeed * dt;
          if (b.y > 58) {
            b.y = getVisibleBottomY(b.z) - 1.5;
            const spreadX = 16 + (1 - (b.z + 95) / 110) * 85;
            b.x = (Math.random() - 0.5) * spreadX * 1.3;
          }
        }

        const igniteScale = reduced ? 1 : 0.25 + 0.75 * smoothstep(0, 0.45, ageSinceRelease);
        const swayX = Math.sin(elapsed * b.swayFreq + b.swayPhase) * b.swayAmp;
        const tiltZ = Math.cos(elapsed * b.swayFreq + b.swayPhase) * b.tiltAmp;
        const tiltX =
          Math.sin(elapsed * (b.swayFreq * 0.8) + b.swayPhase) * (b.tiltAmp * 0.7);

        dummy.position.set(b.x + swayX, b.y, b.z);
        dummy.rotation.set(tiltX, b.rotY, tiltZ);
        dummy.scale.setScalar(b.scale * igniteScale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;

      if (!reduced && elapsed >= 3.2) {
        const posAttr = speckGeom.getAttribute("position") as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < speckCount; i += 1) {
          arr[i * 3 + 1] += speckSpeeds[i] * speedFactor * dt;
          arr[i * 3] += Math.sin(elapsed * 0.4 + i) * 0.015;
          if (arr[i * 3 + 1] > 88) {
            arr[i * 3 + 1] = -8;
            arr[i * 3] = (Math.random() - 0.5) * 165;
          }
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      speckGeom.dispose();
      speckMat.dispose();
      haloTex?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [active, lanternCount, lanternSpeed, reduced]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {/* Warm golden crowd/horizon glow intensifying as lantern waves multiply */}
      <div
        ref={horizonGlowRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 transition-opacity duration-700"
        style={{
          opacity: reduced ? 1 : 0.16,
          background:
            "linear-gradient(to top, rgba(235, 148, 42, 0.28) 0%, rgba(168, 92, 24, 0.1) 45%, transparent 100%)",
        }}
      />
    </div>
  );
}
