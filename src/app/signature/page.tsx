"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Clock, Heart, Lock, Sparkles } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";

const FLOATING_PETALS = [
  { id: 1, left: "12%", delay: 0, dur: 6.5, size: 16 },
  { id: 2, left: "26%", delay: 1.4, dur: 7.2, size: 14 },
  { id: 3, left: "41%", delay: 0.7, dur: 6.0, size: 18 },
  { id: 4, left: "58%", delay: 2.1, dur: 7.5, size: 14 },
  { id: 5, left: "73%", delay: 0.4, dur: 6.8, size: 16 },
  { id: 6, left: "87%", delay: 1.8, dur: 7.0, size: 15 },
];

function SignatureContent() {
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const searchParams = useSearchParams();
  const adminView = searchParams.get("adminView") === "1" && isAdminSession;

  const prefersReduced = useReducedMotion();
  const reduced =
    prefersReduced || bundle.content.website.animationLevel === "reduced";

  const celeb = bundle.content.celebration;
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [syncedNowMs, setSyncedNowMs] = useState<number>(() => Date.now());
  // 0: "Made with Love by KLenny", 1: "for Lalli Maa"
  const [phase, setPhase] = useState<0 | 1>(0);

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
      .catch(() => {});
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

  // Continuous direct loop without pausing at L:
  // "Made with Love by KLenny" -> exit K, enny, Made with Love by -> directly "for Lalli Maa"
  useEffect(() => {
    if (!isUnlocked || reduced) return;

    const id = window.setInterval(() => {
      setPhase((p) => (p === 0 ? 1 : 0));
    }, 3200);

    return () => window.clearInterval(id);
  }, [isUnlocked, reduced]);

  const suffixText = "alli Maa";
  const effectivePhase = reduced ? 1 : phase;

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
          <h1 className="font-display text-3xl text-white sm:text-4xl">
            Signature Opens With 2027
          </h1>
          <p className="font-poetic text-xl leading-relaxed text-slate-200/90">
            This dedicated closing signature opens right after the countdown reaches midnight in{" "}
            <span className="text-amber-200">{celeb.timezone || "Asia/Kolkata"}</span>.
          </p>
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
    <PageShell className="flex flex-col items-center justify-center">
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center space-y-8 py-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200/85 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>From My Heart · Dedication</span>
        </div>

        <h1 className="font-display text-3xl font-medium tracking-wide text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl">
          One Last Signature Note
        </h1>

        {/* Main Romantic Signature Stage */}
        <section className="cinematic-glass relative w-full overflow-visible rounded-[2rem] border border-rose-300/30 px-6 py-16 shadow-[0_0_80px_rgba(244,114,182,0.12)] sm:px-14 sm:py-24">
          {/* Candlelit Rose-Gold & Amber Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-[min(32rem,90vw)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(244,114,182,0.24) 0%, rgba(251,191,36,0.18) 42%, rgba(3,6,18,0) 74%)",
            }}
          />

          {/* Soft Drifting Floating Romantic Hearts */}
          {!reduced &&
            FLOATING_PETALS.map((petal) => (
              <motion.div
                key={petal.id}
                aria-hidden="true"
                initial={{ y: 220, opacity: 0, scale: 0.7 }}
                animate={{
                  y: [-20, -240],
                  opacity: [0, 0.55, 0.45, 0],
                  x: [0, petal.id % 2 === 0 ? 18 : -18, 0],
                }}
                transition={{
                  duration: petal.dur,
                  delay: petal.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ left: petal.left, bottom: "-10%" }}
                className="pointer-events-none absolute text-rose-300/60"
              >
                <Heart
                  style={{ width: petal.size, height: petal.size }}
                  className="fill-rose-300/35 drop-shadow-[0_0_8px_rgba(244,114,182,0.5)]"
                />
              </motion.div>
            ))}

          {/* Top Romantic Swirl */}
          <div className="relative mx-auto mb-6 flex items-center justify-center gap-3 text-rose-200/70">
            <span className="h-px w-16 bg-gradient-to-r from-transparent via-amber-200/60 to-rose-300/60" />
            <Heart className="h-4 w-4 animate-pulse fill-rose-300/60 text-rose-200" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent via-amber-200/60 to-rose-300/60" />
          </div>

          <div className="relative flex min-h-[128px] items-baseline justify-center overflow-visible py-4 font-romantic text-4xl leading-[1.6] text-white sm:text-5xl md:text-6xl">
            {/* LEFT 1: "Made with Love by K" smoothly folds width -> 0 so L slides right-to-left */}
            <motion.span
              initial={false}
              animate={{
                width: effectivePhase === 0 ? "auto" : 0,
                opacity: effectivePhase === 0 ? 1 : 0,
              }}
              transition={{
                width: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.55, ease: "easeInOut" },
              }}
              className={`inline-flex shrink-0 items-baseline whitespace-nowrap py-5 -my-5 ${
                effectivePhase === 0 ? "overflow-visible" : "overflow-hidden"
              }`}
            >
              <span className="mr-3 pl-2 text-2xl text-rose-200/90 sm:text-4xl md:text-5xl">
                Made with Love by
              </span>
              <span className="font-romantic pr-2 text-4xl text-white drop-shadow-[0_4px_22px_rgba(244,114,182,0.45)] sm:text-5xl md:text-6xl">
                K
              </span>
            </motion.span>

            {/* LEFT 2: "for " smoothly reveals on the left of L */}
            <motion.span
              initial={false}
              animate={{
                width: effectivePhase === 1 ? "auto" : 0,
                opacity: effectivePhase === 1 ? 1 : 0,
              }}
              transition={{
                width: {
                  duration: 0.7,
                  delay: effectivePhase === 1 ? 0.38 : 0,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: {
                  duration: 0.55,
                  delay: effectivePhase === 1 ? 0.45 : 0,
                  ease: "easeOut",
                },
              }}
              className="inline-block shrink-0 overflow-hidden whitespace-nowrap py-5 -my-5 text-2xl text-rose-200/90 sm:text-4xl md:text-5xl"
            >
              <span className="pl-2 pr-3">for</span>
            </motion.span>

            {/* ANCHORED "L" — slides smoothly right-to-left between KLenny and Lalli Maa */}
            <span className="inline-block shrink-0 py-5 -my-5 pl-0.5 font-romantic text-4xl text-white drop-shadow-[0_4px_22px_rgba(244,114,182,0.45)] sm:text-5xl md:text-6xl">
              L
            </span>

            {/* RIGHT 1: "enny" fades & collapses cleanly */}
            <motion.span
              initial={false}
              animate={{
                width: effectivePhase === 0 ? "auto" : 0,
                opacity: effectivePhase === 0 ? 1 : 0,
              }}
              transition={{
                width: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.5, ease: "easeInOut" },
              }}
              className="inline-block shrink-0 overflow-hidden whitespace-nowrap py-5 -my-5 font-romantic text-4xl text-white drop-shadow-[0_4px_22px_rgba(244,114,182,0.45)] sm:text-5xl md:text-6xl"
            >
              <span className="pl-0.5 pr-4">enny</span>
            </motion.span>

            {/* RIGHT 2: "alli Maa 💛✨" smoothly unrolls directly out from L */}
            <motion.span
              initial={false}
              animate={{
                width: effectivePhase === 1 ? "auto" : 0,
                opacity: effectivePhase === 1 ? 1 : 0,
              }}
              transition={{
                width: {
                  duration: 0.9,
                  delay: effectivePhase === 1 ? 0.42 : 0,
                  ease: [0.22, 1, 0.36, 1],
                },
                opacity: {
                  duration: 0.65,
                  delay: effectivePhase === 1 ? 0.48 : 0,
                  ease: "easeOut",
                },
              }}
              className="inline-flex shrink-0 items-baseline overflow-hidden whitespace-nowrap py-5 -my-5 font-romantic text-4xl text-white drop-shadow-[0_4px_22px_rgba(244,114,182,0.45)] sm:text-5xl md:text-6xl"
            >
              <span>{suffixText}</span>
              <span className="ml-2.5 pr-4 text-2xl sm:text-3xl">💛✨</span>
            </motion.span>
          </div>

          {/* Subtle Romantic Caption */}
          <div className="relative mx-auto mt-6 flex items-center justify-center gap-3 text-amber-200/75">
            <span className="h-px w-20 bg-gradient-to-r from-transparent via-rose-300/50 to-amber-200/60" />
            <span className="font-poetic text-sm italic tracking-wider text-rose-100/90">
              {effectivePhase === 0
                ? "Made with Love by KLenny…"
                : "Always for Lalli Maa 💛"}
            </span>
            <span className="h-px w-20 bg-gradient-to-l from-transparent via-rose-300/50 to-amber-200/60" />
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => navigateWithWarp(adminView ? "/feedback?adminView=1" : "/feedback")}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/20 px-8 py-3.5 font-display text-xs tracking-[0.24em] text-white uppercase shadow-[0_0_32px_rgba(212,175,55,0.3)] backdrop-blur-md transition hover:bg-amber-400/30"
          >
            <span>Continue to Feedback & Rating</span>
            <ArrowRight className="h-4 w-4 text-amber-300 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

export default function SignaturePage() {
  return (
    <Suspense fallback={null}>
      <SignatureContent />
    </Suspense>
  );
}
