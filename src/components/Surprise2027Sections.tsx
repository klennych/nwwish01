"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CameraOff,
  Dices,
  Download,
  Heart,
  HelpCircle,
  MailOpen,
  RotateCw,
  Sparkles,
  Ticket,
  Trophy,
  Wand2,
} from "lucide-react";

const PROMISES_2027 = [
  {
    id: "p1",
    seal: "Promise I",
    title: "Never Alone",
    body: "On busy days, quiet days, or hard days, you will never have to face anything alone. I am always one call away, Lalli Maa. 💛",
  },
  {
    id: "p2",
    seal: "Promise II",
    title: "More Coffee & Laughs",
    body: "More unplanned coffee dates, late-night talks, silly photos, and random adventures together all through 2027. ☕✨",
  },
  {
    id: "p3",
    seal: "Promise III",
    title: "Always In My Chapters",
    body: "2026 was only the start of our favorite memories. In 2027 and every year after, I want you right beside me. 🌌❤️",
  },
];

const FORTUNES_2027 = [
  "2027 Forecast: Peaceful mornings, big wins, endless laughter, and at least 50 coffee dates together. ☕💛",
  "Lucky Charm Unlocked: Whoever is reading this is deeply loved, endlessly appreciated, and never alone. ✨",
  "2027 Secret Note: Every time you smile this year, remember you are my favorite chapter of 2026 and 2027. 🌸",
  "Cosmic Blessing: May 2027 bring you every dream your heart quietly wished for — and more reasons to smile. 🌠",
];

// 6-slice wheel where "ALL OF THE ABOVE!" has a 50% weighted probability on every spin
const WHEEL_SLICES = [
  { id: "all", label: "ALL OF IT! 💛", detail: "Coffee + Movie + Drive + Food — ALL with me! 🎉☕🎬", color: "#d97706" },
  { id: "coffee", label: "Coffee Date ☕", detail: "A warm coffee date with me — my treat! ☕💛", color: "#1e3a8a" },
  { id: "movie", label: "Movie Night 🎬", detail: "Pick any movie you want & popcorn is on me! 🍿🎬", color: "#7c3aed" },
  { id: "drive", label: "Night Drive 🌙", detail: "Windows down, favorite playlist, long drive together! 🎶🌙", color: "#0f766e" },
  { id: "food", label: "Foodie Treat 🍕", detail: "Your favorite comfort food date with zero excuses! 🍕✨", color: "#be185d" },
  { id: "icecream", label: "Ice Cream 🍦", detail: "Late-night ice cream & endless gossip walk! 🍦💫", color: "#4338ca" },
];

const TRUTH_OR_DARE = [
  { type: "TRUTH", text: "What was your absolute favorite moment with me in 2026? Be honest! 👀💛" },
  { type: "DARE", text: "Screenshot this right now and send it to me with a coffee emoji ☕!" },
  { type: "TRUTH", text: "Coffee date this week — Yes, Definitely Yes, or 100% Yes? 😌" },
  { type: "DARE", text: "Send me a 5-second voice note saying 'Happy New Year!' 🎙️✨" },
  { type: "TRUTH", text: "Who laughs louder at silly jokes — you or me? 😂" },
  { type: "DARE", text: "Use the Mirror above, take a cute selfie, and keep it for 2027! 📸💛" },
];

const SCRATCH_COUPONS = [
  {
    id: "c1",
    emoji: "☕🚗",
    title: "1 Free Coffee + Long Drive",
    detail: "Redeemable anytime in 2027 — zero excuses, my treat!",
  },
  {
    id: "c2",
    emoji: "🍿🎬",
    title: "1 Movie Night (Your Pick)",
    detail: "You pick the movie, I bring all your favorite snacks.",
  },
  {
    id: "c3",
    emoji: "🫂💛",
    title: "1 Instant Hug / Peace Pass",
    detail: "Valid whenever you're upset or tired — instant calm & hug.",
  },
  {
    id: "c4",
    emoji: "🍦🌙",
    title: "1 Midnight Ice Cream Run",
    detail: "Late-night cravings? Call me and we go!",
  },
];

const BESTIE_QUIZ = [
  {
    q: "What is my favorite thing to do when we hang out?",
    options: ["Endless talking & laughing ☕", "Just scrolling phones", "Sitting in silence"],
    correct: 0,
    reply: "Always talking, laughing & making memories with you! 💛",
  },
  {
    q: "Who is the prettiest person in my entire 2026?",
    options: ["Some celebrity", "YOU, Kanmani (Lalli Maa) ✨", "No one"],
    correct: 1,
    reply: "1000% you — zero competition! ❤️",
  },
  {
    q: "What happens if we ever have a small misunderstanding in 2027?",
    options: ["We stop talking", "We talk it out & stay together 🤞", "We ignore each other"],
    correct: 1,
    reply: "Always talking it out and never letting ego win. 🕊️💛",
  },
  {
    q: "Our first 2027 plan together should be...",
    options: ["Coffee + Movie + Everything! 🎉", "Nothing", "Wait till 2028"],
    correct: 0,
    reply: "Coffee + Movie + Everything — let's make it happen! ☕🎬",
  },
];

function ScratchCouponCard({
  coupon,
}: {
  coupon: (typeof SCRATCH_COUPONS)[number];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#d4af37");
    grad.addColorStop(0.5, "#f6e6b4");
    grad.addColorStop(1, "#b8860b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(17, 21, 38, 0.75)";
    ctx.font = "600 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RUB HERE TO SCRATCH ✨", canvas.width / 2, canvas.height / 2 + 5);
  }, [revealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <div className="cinematic-glass relative overflow-hidden rounded-2xl border border-amber-300/40 p-4">
      <div className="flex min-h-[116px] flex-col items-center justify-center text-center">
        <span className="text-2xl">{coupon.emoji}</span>
        <h4 className="mt-1.5 font-display text-sm text-amber-100">{coupon.title}</h4>
        <p className="mt-1 font-poetic text-sm text-slate-200">{coupon.detail}</p>
      </div>

      {!revealed && (
        <canvas
          ref={canvasRef}
          width={320}
          height={140}
          onPointerDown={(e) => {
            drawingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (drawingRef.current) scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            drawingRef.current = false;
          }}
          onPointerLeave={() => {
            drawingRef.current = false;
          }}
          className="absolute inset-0 h-full w-full cursor-pointer touch-none rounded-2xl"
        />
      )}

      {!revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="absolute bottom-2 right-2 z-10 cursor-pointer rounded-full border border-black/30 bg-black/60 px-2.5 py-0.5 text-[10px] font-medium text-amber-100 backdrop-blur-sm hover:bg-black/80"
        >
          Tap to Reveal
        </button>
      )}
    </div>
  );
}

export function Surprise2027Sections() {
  // Front-camera mirror reveal state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  // Interactive envelopes & fortune
  const [openedPromises, setOpenedPromises] = useState<Record<string, boolean>>({});
  const [fortuneIdx, setFortuneIdx] = useState<number | null>(null);

  // Spin Wheel state (50% chance on index 0 = "ALL OF IT!")
  const [wheelRotation, setWheelRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState<(typeof WHEEL_SLICES)[number] | null>(null);

  // Catch My Heart mini-game state
  const [heartGameActive, setHeartGameActive] = useState(false);
  const [heartScore, setHeartScore] = useState(0);
  const [heartTimeLeft, setHeartTimeLeft] = useState(12);
  const [heartPos, setHeartPos] = useState({ x: 50, y: 50 });

  // Truth or Dare state
  const [todIdx, setTodIdx] = useState<number | null>(null);

  // Mini Couple/Bestie Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  useEffect(() => {
    if (!heartGameActive) return;
    const timer = window.setInterval(() => {
      setHeartTimeLeft((prev) => {
        if (prev <= 1) {
          setHeartGameActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [heartGameActive]);

  const handleOpenCamera = async () => {
    setCameraError(null);
    setSnapshotUrl(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera is not supported on this browser — but spoiler: it's YOU, Kanmani! 💛✨");
      return;
    }
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(
        "Camera permission was declined — but you already know who it is: it's YOU, Kanmani (Lalli Maa)! 💛✨"
      );
    } finally {
      setCameraLoading(false);
    }
  };

  const handleTakeSnapshot = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    ctx.fillStyle = "rgba(4, 7, 20, 0.65)";
    ctx.fillRect(0, canvas.height - 64, canvas.width, 64);
    ctx.fillStyle = "#f6e6b4";
    ctx.font = "600 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("The most beautiful person of 2026 & 2027 — Kanmani ✨", canvas.width / 2, canvas.height - 24);

    setSnapshotUrl(canvas.toDataURL("image/png"));
  };

  const handleSpinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWheelResult(null);

    // 50% chance to land on index 0 ("ALL OF IT!"), 50% across the other 5 slices
    const winningIdx =
      Math.random() < 0.5 ? 0 : 1 + Math.floor(Math.random() * (WHEEL_SLICES.length - 1));
    const sliceAngle = 360 / WHEEL_SLICES.length;
    const targetSliceCenter = winningIdx * sliceAngle + sliceAngle / 2;
    const desiredMod = (360 - targetSliceCenter) % 360;

    setWheelRotation((prev) => {
      const currentMod = ((prev % 360) + 360) % 360;
      const delta = (desiredMod - currentMod + 360) % 360;
      return prev + 360 * 5 + delta;
    });

    window.setTimeout(() => {
      setSpinning(false);
      setWheelResult(WHEEL_SLICES[winningIdx]);
    }, 3600);
  };

  const startHeartGame = () => {
    setHeartScore(0);
    setHeartTimeLeft(12);
    setHeartPos({ x: 50, y: 50 });
    setHeartGameActive(true);
  };

  const catchHeart = () => {
    if (!heartGameActive) return;
    setHeartScore((s) => s + 1);
    setHeartPos({
      x: 15 + Math.random() * 70,
      y: 18 + Math.random() * 64,
    });
  };

  const sliceAngle = 360 / WHEEL_SLICES.length;
  const wheelGradient = WHEEL_SLICES.map(
    (s, i) => `${s.color} ${i * sliceAngle}deg ${(i + 1) * sliceAngle}deg`
  ).join(", ");

  return (
    <div className="w-full space-y-10 text-left">
      {/* 1. "I saw someone beautiful in 2026... Want to know who?" Front-Camera Mirror */}
      <section className="cinematic-glass relative overflow-hidden rounded-3xl border border-amber-300/40 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3.5 py-1 text-[11px] tracking-[0.25em] text-amber-200 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            A 2026 Secret Reveal
          </span>
          <h2 className="mt-4 font-display text-2xl text-white sm:text-3xl">
            I saw someone so beautiful in 2026... Want to know who? 👀💛
          </h2>
          <p className="mt-2 max-w-xl font-poetic text-lg text-slate-200/90">
            Tap the button below to open your front camera and see the exact person who made my whole 2026 magical.
          </p>

          {!cameraOpen ? (
            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                type="button"
                disabled={cameraLoading}
                onClick={handleOpenCamera}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase shadow-[0_0_30px_rgba(246,230,180,0.3)] transition hover:bg-amber-400/35 disabled:opacity-50"
              >
                <Camera className="h-4 w-4 text-amber-200" />
                {cameraLoading ? "Opening Mirror..." : "Reveal Who It Is ✨"}
              </button>
              {cameraError && (
                <p className="max-w-md rounded-2xl border border-amber-300/35 bg-amber-400/10 px-4 py-3 font-poetic text-base text-amber-100">
                  {cameraError}
                </p>
              )}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 w-full max-w-md space-y-4"
            >
              <div className="relative overflow-hidden rounded-3xl border-2 border-amber-300/65 bg-black shadow-[0_0_45px_rgba(246,230,180,0.28)]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="aspect-[3/4] w-full -scale-x-100 object-cover sm:aspect-[4/3]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 text-center">
                  <p className="font-display text-base text-amber-200 sm:text-lg">
                    It&apos;s YOU, Kanmani (Lalli Maa) 💛✨
                  </p>
                  <p className="mt-0.5 font-poetic text-sm text-amber-50/90">
                    My favorite face of 2026 &amp; the one I want in my 2027 too.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleTakeSnapshot}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/20 px-5 py-2 text-xs font-medium tracking-wider text-amber-100 uppercase transition hover:bg-amber-400/30"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Capture Moment
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-medium tracking-wider text-slate-200 uppercase transition hover:bg-white/15"
                >
                  <CameraOff className="h-3.5 w-3.5" />
                  Close Camera
                </button>
              </div>

              {snapshotUrl && (
                <div className="space-y-2 rounded-2xl border border-amber-300/35 bg-black/50 p-3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={snapshotUrl}
                    alt="Kanmani 2027 Mirror Snapshot"
                    className="mx-auto max-h-60 rounded-xl object-contain"
                  />
                  <a
                    href={snapshotUrl}
                    download="kanmani-2027-secret-reveal.png"
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400/20 px-4 py-1.5 text-xs text-amber-100 hover:bg-amber-400/30"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Save Photo
                  </a>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* 2. Funny Spin Wheel (50% chance on "ALL OF IT!") */}
      <section className="cinematic-glass rounded-3xl border border-amber-300/40 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3.5 py-1 text-[11px] tracking-[0.25em] text-amber-200 uppercase">
            <RotateCw className="h-3.5 w-3.5" />
            Funny 2027 Date Wheel
          </span>
          <h2 className="mt-3 font-display text-2xl text-white sm:text-3xl">
            Spin the Wheel: What Are We Doing Together? 🎡💛
          </h2>
          <p className="mt-1.5 max-w-lg font-poetic text-base text-slate-200/90">
            Coffee with me, movie night, night drive, foodie treat... or ALL of them at once!
          </p>

          <div className="relative mt-6 flex flex-col items-center">
            {/* Pointer */}
            <div className="z-20 -mb-3 h-0 w-0 border-x-[12px] border-t-[20px] border-x-transparent border-t-amber-300 drop-shadow-[0_0_10px_rgba(246,230,180,0.8)]" />

            {/* Wheel */}
            <div
              className="relative h-64 w-64 rounded-full border-4 border-amber-300/75 shadow-[0_0_50px_rgba(246,230,180,0.25)] sm:h-72 sm:w-72"
              style={{
                background: `conic-gradient(${wheelGradient})`,
                transform: `rotate(${wheelRotation}deg)`,
                transition: spinning ? "transform 3.6s cubic-bezier(0.15, 0.85, 0.2, 1)" : "none",
              }}
            >
              {WHEEL_SLICES.map((slice, i) => {
                const angle = i * sliceAngle + sliceAngle / 2;
                return (
                  <div
                    key={slice.id}
                    className="pointer-events-none absolute inset-0 flex items-start justify-center pt-5"
                    style={{ transform: `rotate(${angle}deg)` }}
                  >
                    <span className="max-w-[78px] text-center text-[10px] font-bold leading-tight text-white drop-shadow sm:text-[11px]">
                      {slice.label}
                    </span>
                  </div>
                );
              })}

              {/* Center Hub */}
              <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-200 bg-[#040714] text-amber-200 shadow-lg">
                <Heart className="h-5 w-5 fill-amber-300 text-amber-300" />
              </div>
            </div>

            <button
              type="button"
              disabled={spinning}
              onClick={handleSpinWheel}
              className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/60 bg-amber-400/25 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase shadow-[0_0_25px_rgba(246,230,180,0.3)] transition hover:bg-amber-400/35 disabled:opacity-50"
            >
              <RotateCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
              {spinning ? "Spinning..." : "Spin With Me ✨"}
            </button>

            {wheelResult && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 max-w-md rounded-2xl border border-amber-300/50 bg-amber-400/15 px-5 py-3.5 text-center"
              >
                <p className="font-display text-sm tracking-wider text-amber-200 uppercase">
                  Winner: {wheelResult.label}
                </p>
                <p className="mt-1 font-poetic text-lg text-white">{wheelResult.detail}</p>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Mini Funny Games Grid: Catch My Heart + Truth or Dare */}
      <section className="grid gap-6 md:grid-cols-2">
        {/* Catch My Heart */}
        <div className="cinematic-glass flex flex-col justify-between rounded-3xl border border-amber-300/35 p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.22em] text-amber-200 uppercase">
                <Trophy className="h-4 w-4 text-amber-300" />
                Catch My Heart
              </span>
              <span className="rounded-full border border-amber-300/35 bg-black/40 px-3 py-1 text-xs text-amber-100">
                Score: {heartScore} · {heartTimeLeft}s
              </span>
            </div>
            <p className="mt-2 font-poetic text-base text-slate-200/90">
              Tap the glowing heart as fast as you can in 12 seconds!
            </p>
          </div>

          <div className="relative mt-4 h-48 overflow-hidden rounded-2xl border border-white/10 bg-[#040714]/80">
            {heartGameActive ? (
              <button
                type="button"
                onClick={catchHeart}
                style={{ left: `${heartPos.x}%`, top: `${heartPos.y}%` }}
                aria-label="Catch heart"
                className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border border-amber-300/70 bg-amber-400/25 p-3 text-amber-200 shadow-[0_0_24px_rgba(246,230,180,0.6)] transition active:scale-90"
              >
                <Heart className="h-6 w-6 fill-amber-300 text-amber-300" />
              </button>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                {heartTimeLeft === 0 ? (
                  <p className="mb-3 font-poetic text-lg text-amber-100">
                    You caught {heartScore} hearts! (Even 1 was enough — you already have mine 💛)
                  </p>
                ) : (
                  <p className="mb-3 font-poetic text-base text-slate-300">
                    Ready to test your reflexes, Lalli Maa?
                  </p>
                )}
                <button
                  type="button"
                  onClick={startHeartGame}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/20 px-5 py-2 text-xs font-medium tracking-wider text-amber-100 uppercase hover:bg-amber-400/30"
                >
                  {heartTimeLeft === 0 ? "Play Again" : "Start Game"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bestie Truth or Dare */}
        <div className="cinematic-glass flex flex-col justify-between rounded-3xl border border-amber-300/35 p-6">
          <div>
            <div className="flex items-center gap-2 text-xs tracking-[0.22em] text-amber-200 uppercase">
              <Dices className="h-4 w-4 text-amber-300" />
              Bestie Truth or Dare
            </div>
            <p className="mt-2 font-poetic text-base text-slate-200/90">
              Draw a random 2027 card — no skipping allowed! 😄
            </p>
          </div>

          <div className="mt-4 flex min-h-[140px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#040714]/80 p-5 text-center">
            {todIdx === null ? (
              <p className="font-poetic text-base text-slate-300">
                Tap below to draw your first Truth or Dare card.
              </p>
            ) : (
              <>
                <span className="rounded-full border border-amber-300/45 bg-amber-400/20 px-3 py-0.5 text-[10px] font-bold tracking-[0.25em] text-amber-200 uppercase">
                  {TRUTH_OR_DARE[todIdx].type}
                </span>
                <p className="mt-3 font-poetic text-lg leading-relaxed text-amber-50">
                  {TRUTH_OR_DARE[todIdx].text}
                </p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              setTodIdx((prev) =>
                prev === null ? 0 : (prev + 1) % TRUTH_OR_DARE.length
              )
            }
            className="mt-4 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/20 px-5 py-2 text-xs font-medium tracking-[0.2em] text-amber-100 uppercase hover:bg-amber-400/30"
          >
            <Dices className="h-4 w-4" />
            {todIdx === null ? "Draw Card" : "Next Card"}
          </button>
        </div>
      </section>

      {/* 4. Three Sealed Promises for 2027 */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
          <MailOpen className="h-4 w-4 text-amber-300" />
          <span>3 Sealed Promises For Our 2027 · Tap Each Envelope</span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {PROMISES_2027.map((item) => {
            const isOpen = Boolean(openedPromises[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setOpenedPromises((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                }
                className={`cinematic-glass flex min-h-[150px] cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition ${
                  isOpen
                    ? "border-amber-300/65 bg-amber-400/15"
                    : "border-white/15 hover:border-amber-300/45"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.25em] text-amber-300 uppercase">
                    {item.seal}
                  </span>
                  <Heart
                    className={`h-4 w-4 transition ${
                      isOpen ? "fill-amber-300 text-amber-300" : "text-amber-200/60"
                    }`}
                  />
                </div>

                {isOpen ? (
                  <div className="mt-3 space-y-1.5">
                    <h4 className="font-display text-base text-white">{item.title}</h4>
                    <p className="font-poetic text-base leading-relaxed text-amber-50/95">
                      {item.body}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-col items-center py-2 text-center">
                    <MailOpen className="h-6 w-6 text-amber-300/80" />
                    <p className="mt-2 font-display text-xs tracking-[0.2em] text-amber-100 uppercase">
                      Tap to Unseal
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. 2027 Fortune & Lucky Charm */}
      <section className="cinematic-glass rounded-3xl border border-amber-300/35 p-6 text-center">
        <div className="flex items-center justify-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
          <Wand2 className="h-4 w-4 text-amber-300" />
          <span>Your 2027 Midnight Fortune</span>
        </div>

        <p className="mx-auto mt-3 max-w-2xl font-poetic text-xl leading-relaxed text-amber-50">
          {fortuneIdx === null
            ? "Tap below to draw a special 2027 blessing written just for you."
            : FORTUNES_2027[fortuneIdx]}
        </p>

        <button
          type="button"
          onClick={() =>
            setFortuneIdx((prev) =>
              prev === null ? 0 : (prev + 1) % FORTUNES_2027.length
            )
          }
          className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/20 px-6 py-2 text-xs font-medium tracking-[0.2em] text-amber-100 uppercase transition hover:bg-amber-400/30"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          {fortuneIdx === null ? "Draw My 2027 Fortune" : "Draw Another Blessing"}
        </button>
      </section>

      {/* 6. Scratch-Off 2027 Date Coupons */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs tracking-[0.26em] text-amber-200 uppercase">
          <Ticket className="h-4 w-4 text-amber-300" />
          <span>Scratch-Off 2027 Date Coupons · Rub Foil With Your Finger</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {SCRATCH_COUPONS.map((coupon) => (
            <ScratchCouponCard key={coupon.id} coupon={coupon} />
          ))}
        </div>
      </section>

      {/* 7. How Well Do You Know Us? Mini Quiz */}
      <section className="cinematic-glass space-y-5 rounded-3xl border border-amber-300/35 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs tracking-[0.24em] text-amber-200 uppercase">
            <HelpCircle className="h-4 w-4 text-amber-300" />
            <span>How Well Do You Know Us? · Mini Quiz</span>
          </div>
          <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-xs text-amber-100">
            Score:{" "}
            {
              BESTIE_QUIZ.filter((item, idx) => quizAnswers[idx] === item.correct)
                .length
            }{" "}
            / {BESTIE_QUIZ.length}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {BESTIE_QUIZ.map((item, qIdx) => {
            const picked = quizAnswers[qIdx];
            const answered = picked !== undefined;
            return (
              <div
                key={qIdx}
                className="space-y-3 rounded-2xl border border-white/10 bg-black/40 p-4"
              >
                <p className="font-display text-sm text-white">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="space-y-2">
                  {item.options.map((opt, oIdx) => {
                    const isCorrect = oIdx === item.correct;
                    const isPicked = picked === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                        }
                        className={`w-full cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs transition ${
                          !answered
                            ? "border-white/15 bg-white/5 text-slate-200 hover:border-amber-300/50"
                            : isCorrect
                            ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
                            : isPicked
                            ? "border-rose-400/50 bg-rose-500/20 text-rose-100"
                            : "border-white/10 bg-white/5 text-slate-400"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p className="font-poetic text-sm text-amber-200">{item.reply}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
