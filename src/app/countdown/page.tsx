"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import {
  formatZonedClock,
  getCountdownBreakdown,
  type CountdownBreakdown,
} from "@/lib/dates";
import { getTextStyleClasses } from "@/lib/styleUtils";

function DigitCard({ value, label }: { value: number; label: string }) {
  const formatted = String(value).padStart(2, "0");
  return (
    <div className="cinematic-glass relative flex flex-col items-center justify-center overflow-hidden rounded-3xl px-4 py-6 sm:px-7 sm:py-8">
      <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/50 to-transparent" />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={formatted}
          suppressHydrationWarning
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="font-display text-4xl font-semibold tracking-wider gold-gradient-text glow-radiant sm:text-6xl md:text-7xl tabular-nums"
        >
          {formatted}
        </motion.span>
      </AnimatePresence>
      <span className="mt-2 text-[10px] tracking-[0.32em] text-amber-200/75 uppercase sm:text-xs">
        {label}
      </span>
    </div>
  );
}

export default function CountdownPage() {
  const router = useRouter();
  const { bundle } = useExperience();

  const pageCfg = bundle.content.countdownPage;
  const celebCfg = bundle.content.celebration;
  const { fontClass, alignClass, glowClass, scaleClass } = getTextStyleClasses(pageCfg.style);

  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [syncedNowMs, setSyncedNowMs] = useState<number>(() => Date.now());
  const wasPositiveRef = useRef<boolean | null>(null);
  const hasTriggeredRedirectRef = useRef<boolean>(false);

  // Sync client clock against /api/time once on mount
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
        // Fallback to local clock if offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Tick smoothly every 250ms
  useEffect(() => {
    const id = window.setInterval(() => {
      setSyncedNowMs(Date.now() + serverOffsetMs);
    }, 250);
    return () => window.clearInterval(id);
  }, [serverOffsetMs]);

  const breakdown: CountdownBreakdown = getCountdownBreakdown(
    celebCfg.targetIso,
    celebCfg.timezone || "Asia/Kolkata",
    syncedNowMs
  );

  // Automatically activate /celebration the exact moment countdown crosses zero
  useEffect(() => {
    if (wasPositiveRef.current === null) {
      wasPositiveRef.current = !breakdown.reached;
      return;
    }
    if (wasPositiveRef.current && breakdown.reached && !hasTriggeredRedirectRef.current) {
      hasTriggeredRedirectRef.current = true;
      router.push("/celebration?auto=1");
    }
  }, [breakdown.reached, router]);

  const liveZoneClock = formatZonedClock(
    syncedNowMs,
    celebCfg.timezone || "Asia/Kolkata"
  );

  return (
    <PageShell className="flex flex-col items-center justify-center">
      {/* Moving Atmospheric Midnight Clouds & Golden Dust */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="animate-cloud-slow absolute -left-1/4 top-[14%] h-[420px] w-[140%] rounded-full opacity-35 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(29, 59, 148, 0.36) 0%, rgba(11, 19, 43, 0.14) 55%, transparent 78%)",
          }}
        />
        <div
          className="animate-cloud-reverse absolute -right-1/4 bottom-[10%] h-[380px] w-[135%] rounded-full opacity-30 blur-3xl"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.16) 0%, rgba(15, 29, 74, 0.2) 48%, transparent 75%)",
          }}
        />
      </div>

      <div className={`relative z-10 mx-auto w-full max-w-5xl space-y-10 ${alignClass}`}>
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200/85 uppercase">
            <Clock className="h-3.5 w-3.5 text-amber-300" />
            <span>{pageCfg.subtitle}</span>
          </div>

          <h1
            className={`${fontClass} ${scaleClass} ${glowClass} text-white font-medium tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]`}
          >
            {pageCfg.title}
          </h1>

          <p className="mx-auto max-w-2xl font-poetic text-xl leading-relaxed text-slate-200/90 sm:text-2xl">
            {pageCfg.poeticMessage}
          </p>
        </div>

        {/* Real-Time Synchronized Countdown Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          <DigitCard value={breakdown.days} label="Days" />
          <DigitCard value={breakdown.hours} label="Hours" />
          <DigitCard value={breakdown.minutes} label="Minutes" />
          <DigitCard value={breakdown.seconds} label="Seconds" />
        </div>

        {/* Current Live Time in Target Timezone */}
        <div className="flex flex-col items-center gap-3 text-xs tracking-[0.22em] text-slate-300/80 uppercase">
          <div>
            Current Time ({celebCfg.timezone || "Asia/Kolkata"}):{" "}
            <span suppressHydrationWarning className="text-amber-200">
              {liveZoneClock}
            </span>
          </div>

          {breakdown.reached && (
            <Link
              href="/celebration"
              className="mt-2 inline-flex items-center gap-2.5 rounded-full border border-amber-300/70 bg-gradient-to-r from-amber-500/30 to-amber-300/20 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-amber-100 uppercase shadow-[0_0_40px_rgba(246,230,180,0.4)] transition hover:scale-[1.02]"
            >
              <Sparkles className="h-4 w-4 text-amber-200" />
              <span>2027 Has Arrived · Enter Celebration</span>
            </Link>
          )}
        </div>
      </div>
    </PageShell>
  );
}
