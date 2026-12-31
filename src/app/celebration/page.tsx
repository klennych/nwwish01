"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Flame,
  Heart,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { Lanterns3DScene } from "@/components/Lanterns3DScene";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";
import { FireworkSoundEngine } from "@/lib/fireworkAudio";
import { getTextStyleClasses } from "@/lib/styleUtils";
import type { FireworksIntensity } from "@/lib/types";

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  exploded: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
}

const DEFAULT_CELEBRATION_ART = [
  {
    id: "art-coffee",
    src: "/samples/celebration-coffee.svg",
    label: "A Slow Coffee Date Together",
  },
  {
    id: "art-lanterns",
    src: "/samples/celebration-lanterns.svg",
    label: "Lanterns Rising For Us",
  },
  {
    id: "art-2027",
    src: "/samples/celebration-2027.svg",
    label: "Our Special 2027",
  },
];

function CelebrationFireworksCanvas({
  intensity,
  active,
  reduced,
  soundEngine,
}: {
  intensity: FireworksIntensity;
  active: boolean;
  reduced: boolean;
  soundEngine: FireworkSoundEngine;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const rockets: FireworkRocket[] = [];
    const sparks: SparkParticle[] = [];

    const spawnIntervalMs =
      intensity === "gentle" ? 1350 : intensity === "grand" ? 780 : 440;
    const burstParticles =
      intensity === "gentle" ? 44 : intensity === "grand" ? 72 : 100;

    const colors = ["#f6e6b4", "#ffd166", "#d4af37", "#fff4d2", "#93c5fd", "#fca5a5"];

    const explode = (rx: number, ry: number) => {
      const pan = (rx / Math.max(1, window.innerWidth)) * 2 - 1;
      soundEngine.playExplosion(pan, intensity);
      const primary = colors[Math.floor(Math.random() * colors.length)];
      const count = isMobile ? Math.round(burstParticles * 0.6) : burstParticles;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.24;
        const speed = 1.6 + Math.random() * 5.0;
        sparks.push({
          x: rx,
          y: ry,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          size: 1.4 + Math.random() * 2.2,
          color: Math.random() < 0.72 ? primary : "#fff7dc",
        });
      }
    };

    const spawnRocket = (xRatio?: number) => {
      if (reduced) return;
      const rx = window.innerWidth * (xRatio ?? 0.1 + Math.random() * 0.8);
      const startY = window.innerHeight + 8;
      const targetY = window.innerHeight * (0.12 + Math.random() * 0.28);
      const vy = -(Math.max(8.5, window.innerHeight * 0.0125) + Math.random() * 2.2);
      const estFrames = Math.max(30, (startY - targetY) / Math.abs(vy));
      const ascentSec = estFrames / 60;
      soundEngine.playLaunch((rx / Math.max(1, window.innerWidth)) * 2 - 1, ascentSec);
      rockets.push({
        x: rx,
        y: startY,
        vx: (Math.random() - 0.5) * 1.1,
        vy,
        targetY,
        exploded: false,
      });
    };

    let openingTimer: number | undefined;
    if (!reduced) {
      // Launch opening rockets from bottom first so the ascending whistle ("going up") leads into bursts
      spawnRocket(0.28);
      spawnRocket(0.72);
      openingTimer = window.setTimeout(() => {
        if (document.hidden) return;
        spawnRocket(0.5);
      }, 240);
    }

    let lastSpawn = performance.now();
    let lastCluster = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      const w = window.innerWidth;
      const h = window.innerHeight;

      // Fade previous firework trails transparently so the Three.js 3D lanterns shine right through
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.fillRect(0, 0, w, h);

      if (!reduced && now - lastSpawn > spawnIntervalMs) {
        lastSpawn = now;
        spawnRocket();
      }

      if (!reduced && now - lastCluster > 4800) {
        lastCluster = now;
        const pan = (Math.random() - 0.5) * 1.4;
        soundEngine.playFirecrackerCluster(
          pan,
          intensity === "gentle" ? 6 : intensity === "grand" ? 11 : 15,
          intensity
        );
      }

      ctx.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.045;

        ctx.fillStyle = "#fff1be";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Glowing golden rocket ascent tail sparks
        for (let t = 0; t < 2; t += 1) {
          sparks.push({
            x: r.x + (Math.random() - 0.5) * 2.5,
            y: r.y + 4 + Math.random() * 5,
            vx: (Math.random() - 0.5) * 0.65,
            vy: 0.7 + Math.random() * 1.1,
            alpha: 0.85,
            decay: 0.065 + Math.random() * 0.04,
            size: 1.1 + Math.random() * 1.1,
            color: "#ffd166",
          });
        }

        if (r.y <= r.targetY || r.vy >= -0.8) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 0.045;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (openingTimer !== undefined) {
        window.clearTimeout(openingTimer);
      }
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [active, intensity, reduced, soundEngine]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[6]"
    />
  );
}

function CelebrationContent() {
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const searchParams = useSearchParams();
  const adminView = searchParams.get("adminView") === "1" && isAdminSession;
  const prefersReduced = useReducedMotion();
  const reduced =
    prefersReduced || bundle.content.website.animationLevel === "reduced";

  const celeb = bundle.content.celebration;
  const { fontClass, alignClass, glowClass } = getTextStyleClasses(celeb.style);

  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [syncedNowMs, setSyncedNowMs] = useState<number>(() => Date.now());
  const [stage, setStage] = useState<number>(0);
  const [replaySeed, setReplaySeed] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [soundUnlocked, setSoundUnlocked] = useState<boolean>(false);
  const [soundEngine] = useState<FireworkSoundEngine>(() => new FireworkSoundEngine());

  // Interactive 2027 Sections State
  const [activeStoryIdx, setActiveStoryIdx] = useState<number>(0);
  const [openedPromiseIds, setOpenedPromiseIds] = useState<Record<string, boolean>>({});
  const [stampedBucketIds, setStampedBucketIds] = useState<Record<string, boolean>>({
    "bk-coffee": true,
  });
  const [customWish, setCustomWish] = useState<string>("");
  const wishSeqRef = useRef<number>(0);
  const [floatingWishLanterns, setFloatingWishLanterns] = useState<
    Array<{ id: number; text: string; leftPct: number }>
  >([]);

  // Enlarged image lightbox + Signature + Feedback & Rating state
  const [enlargedFrame, setEnlargedFrame] = useState<{
    src: string;
    label: string;
  } | null>(null);

  const releaseWishLantern = async (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;
    wishSeqRef.current += 1;
    const id = wishSeqRef.current;
    const slots = [24, 68, 42, 76, 32, 58, 18, 72];
    const leftPct = slots[id % slots.length];
    setFloatingWishLanterns((prev) => [...prev.slice(-7), { id, text, leftPct }]);
    setCustomWish("");

    if (soundEnabled) {
      const ok = await soundEngine.unlock();
      if (ok) {
        setSoundUnlocked(true);
        const pan = (leftPct / 100) * 2 - 1;
        soundEngine.playLaunch(pan, 0.72);
        window.setTimeout(() => {
          soundEngine.playExplosion(pan, "grand");
        }, 720);
      }
    }

    window.setTimeout(() => {
      setFloatingWishLanterns((prev) => prev.filter((item) => item.id !== id));
    }, 6500);
  };

  useEffect(() => {
    const tryUnlock = async () => {
      if (soundEnabled) {
        const ok = await soundEngine.unlock();
        if (ok) setSoundUnlocked(true);
      }
    };
    void tryUnlock();
    window.addEventListener("pointerdown", tryUnlock, { passive: true });
    window.addEventListener("touchstart", tryUnlock, { passive: true });
    window.addEventListener("keydown", tryUnlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", tryUnlock);
      window.removeEventListener("touchstart", tryUnlock);
      window.removeEventListener("keydown", tryUnlock);
    };
  }, [soundEnabled, soundEngine]);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, [soundEngine]);

  const toggleFirecrackerSound = async () => {
    if (!soundEnabled) {
      soundEngine.setEnabled(true);
      const ok = await soundEngine.unlock();
      setSoundUnlocked(ok);
      setSoundEnabled(true);
    } else if (!soundUnlocked) {
      soundEngine.setEnabled(true);
      const ok = await soundEngine.unlock();
      setSoundUnlocked(ok);
    } else {
      soundEngine.setEnabled(false);
      setSoundEnabled(false);
    }
  };

  // Sync clock against /api/time so unlock matches real Asia/Kolkata midnight
  useEffect(() => {
    let active = true;
    fetch("/api/time", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { serverNowMs?: number } | null) => {
        if (!active || !data?.serverNowMs) return;
        const offset = data.serverNowMs - Date.now();
        setServerOffsetMs(offset);
        setSyncedNowMs(Date.now() + offset);
      })
      .catch(() => {
        // fallback to local clock
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSyncedNowMs(Date.now() + serverOffsetMs);
    }, 500);
    return () => window.clearInterval(id);
  }, [serverOffsetMs]);

  const countdown = getCountdownBreakdown(
    celeb.targetIso,
    celeb.timezone || "Asia/Kolkata",
    syncedNowMs
  );
  const isUnlocked = countdown.reached || adminView;
  const effectiveStage = reduced ? 5 : stage;

  // Use real uploaded photos for celebration memory lanterns if present, otherwise curated romantic keepsake art
  const showcaseFrames = useMemo(() => {
    const realImages = bundle.memories
      .filter((m) => !m.isSample && m.mediaType === "image")
      .slice(0, 3)
      .map((m) => ({
        id: m.id,
        src: m.mediaUrl,
        label: m.title,
      }));
    return realImages.length > 0 ? realImages : DEFAULT_CELEBRATION_ART;
  }, [bundle.memories]);

  useEffect(() => {
    if (reduced || !isUnlocked) {
      return;
    }

    // Sequence:
    // 0 -> 1 (0.45s): golden glow emerges
    // 1 -> 2 (0.80s): 3D sky lanterns launch 1-by-1 -> 10 -> 20 -> 40 -> hundreds
    // 2 -> 3 (3.00s): firecrackers & ascending rockets launch AUTOMATICALLY with sound + title reveals
    // 3 -> 4 (4.70s): blessing paragraph reveals
    // 4 -> 5 (6.30s): keepsake frames, wishes & controls reveal
    const timers = [
      window.setTimeout(() => setStage(1), 450),
      window.setTimeout(() => setStage(2), 800),
      window.setTimeout(() => {
        setStage(3);
        if (soundEngine.isEnabled()) {
          void soundEngine.unlock().then((ok) => {
            if (ok) setSoundUnlocked(true);
          });
        }
      }, 3000),
      window.setTimeout(() => setStage(4), 4700),
      window.setTimeout(() => setStage(5), 6300),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [isUnlocked, reduced, replaySeed, soundEngine]);

  const handleReplay = () => {
    setStage(0);
    setReplaySeed((s) => s + 1);
  };

  if (!isUnlocked) {
    return (
      <PageShell className="flex flex-col items-center justify-center">
        <div className="cinematic-glass mx-auto max-w-xl space-y-6 rounded-3xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/45 bg-amber-400/15 text-amber-200 shadow-[0_0_32px_rgba(212,175,55,0.25)]">
            <Lock className="h-7 w-7" />
          </div>
          <p className="text-xs tracking-[0.28em] text-amber-300/85 uppercase">
            Reserved For Midnight
          </p>
          <h1 className="font-display text-3xl gold-gradient-text sm:text-4xl">
            2027 Reveals When the Countdown Ends
          </h1>
          <p className="font-poetic text-xl leading-relaxed text-slate-200/90">
            This final chapter stays sealed until the clock reaches midnight in{" "}
            <span className="text-amber-200">{celeb.timezone || "Asia/Kolkata"}</span>. Wait on the countdown page and it will open automatically.
          </p>
          <div
            suppressHydrationWarning
            className="rounded-2xl border border-amber-300/25 bg-black/35 px-5 py-4 font-display text-2xl tracking-[0.18em] text-amber-100 tabular-nums"
          >
            {String(countdown.days).padStart(2, "0")}d :{" "}
            {String(countdown.hours).padStart(2, "0")}h :{" "}
            {String(countdown.minutes).padStart(2, "0")}m :{" "}
            {String(countdown.seconds).padStart(2, "0")}s
          </div>
          <Link
            href="/countdown"
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/55 bg-amber-400/20 px-7 py-3.5 font-display text-xs tracking-[0.24em] text-amber-100 uppercase transition hover:bg-amber-400/30"
          >
            <Clock className="h-4 w-4 text-amber-200" />
            Return to Live Countdown
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <>
      {/* Optional Custom Celebration Video Backdrop */}
      {celeb.celebrationVideoUrl && (
        <video
          src={celeb.celebrationVideoUrl}
          autoPlay
          loop
          muted
          playsInline
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[2] h-full w-full object-cover opacity-45"
        />
      )}

      {/* Stage 0: Brief Blackout */}
      <AnimatePresence>
        {effectiveStage === 0 && (
          <motion.div
            key={`blackout-${replaySeed}`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="pointer-events-none fixed inset-0 z-30 bg-[#010207]"
          />
        )}
      </AnimatePresence>

      {/* Stage 1: Bright Golden Bloom */}
      <AnimatePresence>
        {effectiveStage >= 1 && (
          <motion.div
            key={`bloom-${replaySeed}`}
            initial={{ opacity: 0, scale: 0.35 }}
            animate={{
              opacity: effectiveStage === 1 ? 0.85 : 0.35,
              scale: effectiveStage === 1 ? 1.25 : 1,
            }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-1/2 z-[4] h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(255,242,194,0.85) 0%, rgba(212,175,55,0.45) 38%, rgba(3,6,18,0) 72%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Stages 2+: Real 3D WebGL Instanced Sky Lanterns (1-by-1 -> 10 -> 20 -> swarm) */}
      <Lanterns3DScene
        key={`lanterns-${replaySeed}`}
        active={effectiveStage >= 2}
        lanternCount={celeb.lanternCount}
        lanternSpeed={celeb.lanternSpeed}
        reduced={Boolean(reduced)}
      />

      {/* Stages 3+: Firecrackers & ascending rockets start right as lantern waves rise */}
      <CelebrationFireworksCanvas
        key={`sky-${replaySeed}`}
        active={effectiveStage >= 3}
        intensity={celeb.fireworksIntensity}
        reduced={Boolean(reduced)}
        soundEngine={soundEngine}
      />

      {/* Discreet Floating Sound Control so visitor can unlock real firecracker sound early */}
      {effectiveStage >= 1 && (
        <button
          type="button"
          onClick={toggleFirecrackerSound}
          className="fixed right-4 top-20 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/40 bg-black/60 px-3.5 py-2 text-[11px] tracking-[0.16em] text-amber-100 uppercase backdrop-blur-md transition hover:border-amber-200 hover:bg-amber-400/20 sm:right-6"
        >
          {soundEnabled && soundUnlocked ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">Firecracker Sound: On</span>
            </>
          ) : soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 animate-pulse text-amber-300" />
              <span>Tap for Real Sound</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden sm:inline">Muted</span>
            </>
          )}
        </button>
      )}

      <PageShell className="z-20 flex flex-col items-center justify-center">

      {/* Stages 3–5: Typography, Floating Keepsake Frames & 2027 Wishes */}
      <div
        className={`relative z-20 mx-auto flex max-w-6xl flex-col items-center space-y-8 py-6 ${alignClass}`}
      >
        <AnimatePresence>
          {effectiveStage >= 3 && (
            <motion.div
              key={`title-${replaySeed}`}
              initial={{ opacity: 0, y: 26, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-black/50 px-4 py-1.5 text-[11px] tracking-[0.32em] text-amber-200 uppercase backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Midnight · January 1, 2027</span>
              </div>

              <h1
                className={`${fontClass} ${glowClass} text-white text-4xl font-semibold tracking-[0.12em] sm:text-6xl md:text-7xl leading-tight drop-shadow-[0_4px_26px_rgba(0,0,0,0.9)]`}
              >
                {celeb.greeting}
              </h1>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {effectiveStage >= 4 && (
            <motion.p
              key={`blessing-${replaySeed}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0 }}
              className="max-w-3xl font-poetic text-2xl leading-relaxed text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)] sm:text-3xl"
            >
              {celeb.blessing}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {effectiveStage >= 5 && (
            <motion.div
              key={`personal-${replaySeed}`}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0 }}
              className="flex w-full flex-col items-center space-y-8"
            >
              <div className="cinematic-glass max-w-3xl rounded-3xl p-6 sm:p-8">
                <p className="font-poetic text-xl leading-relaxed text-white sm:text-2xl">
                  “{celeb.personalMessage}”
                </p>
              </div>

              {/* Floating Memory / Keepsake Art Lantern Cards (Enlarged) */}
              <div className="grid w-full gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {showcaseFrames.map((frame, i) => (
                  <motion.button
                    key={frame.id}
                    type="button"
                    onClick={() => setEnlargedFrame(frame)}
                    animate={
                      reduced
                        ? undefined
                        : { y: [0, i % 2 === 0 ? -8 : 8, 0] }
                    }
                    transition={{
                      duration: 5 + i,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="cinematic-glass group cursor-pointer overflow-hidden rounded-3xl p-3.5 text-left transition hover:border-amber-300/60"
                  >
                    <div className="aspect-[4/3] min-h-[240px] overflow-hidden rounded-2xl bg-black/50">
                      <img
                        src={frame.src}
                        alt={frame.label}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-3 text-center font-poetic text-lg text-amber-100">
                      {frame.label}
                    </p>
                  </motion.button>
                ))}
              </div>

              {/* Floating User-Released Sky Wish Lanterns */}
              <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
                <AnimatePresence>
                  {floatingWishLanterns.map((wl) => (
                    <motion.div
                      key={wl.id}
                      initial={{ y: "88vh", opacity: 0, scale: 0.75 }}
                      animate={{
                        y: "-18vh",
                        opacity: [0, 1, 1, 0],
                        scale: [0.85, 1, 1.05, 0.9],
                      }}
                      transition={{ duration: 6.2, ease: "easeOut" }}
                      style={{ left: `${wl.leftPct}%` }}
                      className="absolute -translate-x-1/2 flex flex-col items-center gap-1.5"
                    >
                      <div className="relative flex h-16 w-12 flex-col items-center justify-end rounded-t-2xl rounded-b-md border border-amber-200/70 bg-gradient-to-t from-amber-300 via-amber-500/80 to-orange-700/70 p-1.5 shadow-[0_0_32px_rgba(255,196,86,0.75)]">
                        <Flame className="h-4 w-4 text-amber-50 drop-shadow-[0_0_8px_#fff]" />
                      </div>
                      <span className="max-w-[180px] rounded-full border border-amber-300/45 bg-black/75 px-3 py-1 text-center font-poetic text-sm text-amber-100 backdrop-blur-md">
                        {wl.text}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* 1. Interactive 2027 Storybook Chapters */}
              {(celeb.stories2027 ?? []).length > 0 && (() => {
                const stories = celeb.stories2027!;
                const safeIdx = Math.min(activeStoryIdx, stories.length - 1);
                const story = stories[safeIdx];
                return (
                  <section className="w-full space-y-4 text-left">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
                        <BookOpen className="h-4 w-4 text-amber-300" />
                        <span>Our 2027 Stories & Chapters Ahead</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveStoryIdx((i) => (i - 1 + stories.length) % stories.length)
                          }
                          aria-label="Previous 2027 story"
                          className="cursor-pointer rounded-full border border-amber-300/35 bg-black/50 p-2 text-amber-200 transition hover:bg-amber-400/20"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-xs text-amber-100/80 tabular-nums">
                          {safeIdx + 1} / {stories.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveStoryIdx((i) => (i + 1) % stories.length)}
                          aria-label="Next 2027 story"
                          className="cursor-pointer rounded-full border border-amber-300/35 bg-black/50 p-2 text-amber-200 transition hover:bg-amber-400/20"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Story Chapter Selector Pills */}
                    <div className="flex flex-wrap gap-2">
                      {stories.map((st, idx) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setActiveStoryIdx(idx)}
                          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition ${
                            idx === safeIdx
                              ? "border-amber-300 bg-amber-400/25 text-amber-50 shadow-[0_0_20px_rgba(212,175,55,0.28)]"
                              : "border-white/15 bg-black/40 text-slate-300 hover:border-amber-300/40"
                          }`}
                        >
                          <span className="mr-1.5">{st.moodEmoji}</span>
                          {st.chapterTag}
                        </button>
                      ))}
                    </div>

                    {/* Active 2027 Story Card */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={story.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.35 }}
                        className="cinematic-glass relative overflow-hidden rounded-3xl border border-amber-300/35 p-6 sm:p-8"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[11px] tracking-[0.26em] text-amber-300 uppercase">
                              {story.chapterTag}
                            </p>
                            <h3 className="mt-1.5 font-display text-2xl text-amber-50 sm:text-3xl">
                              {story.title}
                            </h3>
                          </div>
                          <span className="text-3xl sm:text-4xl">{story.moodEmoji}</span>
                        </div>
                        <p className="mt-4 font-poetic text-xl leading-relaxed text-slate-100 sm:text-2xl">
                          {story.body}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </section>
                );
              })()}

              {/* 2. Send Your Own Sky Lantern Wish Into 2027 */}
              <section className="cinematic-glass w-full space-y-4 rounded-3xl border border-amber-300/35 p-6 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs tracking-[0.26em] text-amber-300 uppercase">
                      Interactive Sky Ritual · Light a Lantern
                    </p>
                    <h3 className="mt-1 font-display text-xl text-amber-50 sm:text-2xl">
                      Release a 2027 Wish Into the Midnight Sky 🏮✨
                    </h3>
                  </div>
                  <Flame className="h-5 w-5 text-amber-300" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    "First Coffee Date Soon ☕💛",
                    "Always Together In 2027 🫶",
                    "Endless Smiles & Peace 🕊️✨",
                    "Midnight Drives & Songs 🌅🎶",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => void releaseWishLantern(preset)}
                      className="cursor-pointer rounded-full border border-amber-300/35 bg-amber-400/10 px-3.5 py-1.5 text-xs text-amber-100 transition hover:bg-amber-400/25"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void releaseWishLantern(customWish);
                  }}
                  className="flex flex-col gap-2.5 sm:flex-row"
                >
                  <input
                    type="text"
                    value={customWish}
                    onChange={(e) => setCustomWish(e.target.value)}
                    placeholder="Type a wish for our 2027 (e.g., Let's go for coffee this week)..."
                    className="flex-1 rounded-full border border-amber-300/30 bg-black/50 px-5 py-3 text-sm text-amber-50 placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-amber-300/60 bg-amber-400/25 px-6 py-3 font-display text-xs tracking-[0.2em] text-amber-50 uppercase transition hover:bg-amber-400/35"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Lantern
                  </button>
                </form>
              </section>

              {/* 3. Tap-to-Open 2027 Midnight Promises */}
              {(celeb.promises2027 ?? []).length > 0 && (
                <section className="w-full space-y-4 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
                      <Heart className="h-4 w-4 text-amber-300" />
                      <span>Tap Each Seal to Unlock My 2027 Promises</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const all: Record<string, boolean> = {};
                        celeb.promises2027?.forEach((p) => {
                          all[p.id] = true;
                        });
                        setOpenedPromiseIds(all);
                      }}
                      className="cursor-pointer rounded-full border border-amber-300/35 bg-black/45 px-3.5 py-1 text-[11px] tracking-wider text-amber-200 uppercase hover:bg-amber-400/20"
                    >
                      Reveal All Seals
                    </button>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {celeb.promises2027!.map((promise) => {
                      const isOpen = Boolean(openedPromiseIds[promise.id]);
                      return (
                        <button
                          key={promise.id}
                          type="button"
                          onClick={() =>
                            setOpenedPromiseIds((prev) => ({
                              ...prev,
                              [promise.id]: !prev[promise.id],
                            }))
                          }
                          className={`cinematic-glass group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition duration-300 ${
                            isOpen
                              ? "border-amber-300/60 bg-amber-400/10 shadow-[0_0_28px_rgba(212,175,55,0.2)]"
                              : "border-white/15 hover:border-amber-300/45"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 font-display text-sm tracking-wide text-amber-100">
                              <span className="text-xl">{promise.emoji}</span>
                              {promise.frontTitle}
                            </span>
                            {isOpen ? (
                              <Unlock className="h-4 w-4 text-amber-300" />
                            ) : (
                              <Lock className="h-4 w-4 text-amber-200/70 transition group-hover:scale-110" />
                            )}
                          </div>
                          {isOpen ? (
                            <p className="mt-3 font-poetic text-lg leading-relaxed text-amber-50">
                              {promise.backMessage}
                            </p>
                          ) : (
                            <p className="mt-3 text-xs tracking-wider text-amber-200/75 uppercase">
                              Tap seal to read promise ✨
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 4. Interactive 2027 Adventure Bucket List */}
              {(celeb.bucketList2027 ?? []).length > 0 && (
                <section className="w-full space-y-4 text-left">
                  <div className="flex items-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>Our 2027 Bucket List · Tap to Lock Plans Together</span>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    {celeb.bucketList2027!.map((item) => {
                      const locked = Boolean(stampedBucketIds[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setStampedBucketIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          className={`cinematic-glass flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                            locked
                              ? "border-amber-300/65 bg-amber-400/15"
                              : "border-white/15 hover:border-amber-300/40"
                          }`}
                        >
                          <div className="space-y-1">
                            <span className="inline-block text-[10px] tracking-[0.24em] text-amber-300 uppercase">
                              {item.seasonTag}
                            </span>
                            <p className="font-display text-base text-amber-50">
                              {item.emoji} {item.title}
                            </p>
                            <p className="font-poetic text-base text-slate-300">
                              {item.subtitle}
                            </p>
                          </div>
                          <span
                            className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                              locked
                                ? "border-amber-300 bg-amber-400 text-black shadow-[0_0_14px_rgba(251,191,36,0.6)]"
                                : "border-white/25 bg-black/40 text-transparent"
                            }`}
                          >
                            <Check className="h-4 w-4" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 5. 2027 Heartfelt Wishes (Coffee date, making 2027 special, I love you so much) */}
              {(celeb.wishes2027 ?? []).length > 0 && (
                <div className="w-full space-y-3 text-left">
                  <div className="flex items-center justify-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
                    <Coffee className="h-3.5 w-3.5 text-amber-300" />
                    <span>What I Want For Us In 2027</span>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {celeb.wishes2027.map((wish, idx) => (
                      <div
                        key={idx}
                        className="cinematic-glass flex items-start gap-3 rounded-2xl p-4"
                      >
                        <Heart className="mt-1 h-4 w-4 shrink-0 text-amber-300" />
                        <p className="font-poetic text-lg leading-relaxed text-amber-50/95">
                          {wish}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/25 bg-black/55 px-7 py-3.5 font-display text-xs tracking-[0.25em] text-amber-100 uppercase shadow-[0_0_35px_rgba(212,175,55,0.2)] backdrop-blur-md transition hover:border-amber-200 hover:bg-amber-400/20"
                >
                  <RotateCcw className="h-4 w-4 text-amber-300 transition-transform duration-500 group-hover:-rotate-180" />
                  <span>{celeb.replayLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateWithWarp(adminView ? "/surprise?adminView=1" : "/surprise")}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-white uppercase shadow-[0_0_35px_rgba(212,175,55,0.35)] backdrop-blur-md transition hover:bg-amber-400/35"
                >
                  <span>Continue to 2027 Surprises</span>
                  <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageShell>

      {/* Enlarged Image Modal for Keepsake Frames */}
      <AnimatePresence>
        {enlargedFrame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEnlargedFrame(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setEnlargedFrame(null)}
              aria-label="Close enlarged photo"
              className="mb-3 self-end rounded-full border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={enlargedFrame.src}
              alt={enlargedFrame.label}
              className="max-h-[82vh] max-w-5xl w-auto rounded-3xl border border-amber-300/30 object-contain shadow-2xl"
            />
            <p className="mt-4 font-poetic text-2xl text-white">
              {enlargedFrame.label}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function CelebrationPage() {
  return (
    <Suspense fallback={null}>
      <CelebrationContent />
    </Suspense>
  );
}
