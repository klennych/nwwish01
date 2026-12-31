"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Clock, Lock, Sparkles } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { Surprise2027Sections } from "@/components/Surprise2027Sections";
import { getCountdownBreakdown } from "@/lib/dates";

function SurprisePageInner() {
  const searchParams = useSearchParams();
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const celeb = bundle.content.celebration;
  const adminView = isAdminSession && searchParams.get("adminView") === "1";

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const breakdown = getCountdownBreakdown(
    celeb.targetIso,
    celeb.timezone || "Asia/Kolkata",
    nowMs
  );
  const isUnlocked = breakdown.reached || adminView;

  if (!isUnlocked) {
    return (
      <PageShell className="flex flex-col items-center justify-center py-12">
        <div className="cinematic-glass relative z-10 mx-auto flex max-w-2xl flex-col items-center rounded-3xl border border-amber-300/35 px-8 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/45 bg-amber-400/15 text-amber-200 shadow-[0_0_30px_rgba(246,230,180,0.25)]">
            <Lock className="h-7 w-7" />
          </div>
          <p className="mt-6 text-xs tracking-[0.35em] text-amber-300/90 uppercase">
            Locked Until 2027 Arrives
          </p>
          <h1 className="mt-3 font-display text-3xl text-white sm:text-5xl">
            A 2027 Surprise Awaits You
          </h1>
          <p className="mt-4 max-w-lg font-poetic text-xl leading-relaxed text-slate-200">
            This secret chapter unlocks automatically when the 2027 countdown reaches zero.
          </p>
          <button
            type="button"
            onClick={() => navigateWithWarp("/countdown")}
            className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/55 bg-amber-400/20 px-7 py-3.5 font-display text-xs tracking-[0.22em] text-white uppercase shadow-[0_0_30px_rgba(246,230,180,0.25)] transition hover:bg-amber-400/30"
          >
            <Clock className="h-4 w-4 text-amber-200" />
            Return to Countdown
          </button>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell className="flex flex-col items-center py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center space-y-10">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Chapter 07 · 2027 Surprises &amp; Games
          </div>
          <h1 className="mt-4 font-display text-3xl text-white sm:text-5xl">
            Just For You, Kanmani 💛✨
          </h1>
          <p className="mx-auto mt-3 max-w-2xl font-poetic text-xl text-slate-200/90">
            A little secret reveal, a spin wheel with me, and a few midnight games to start our 2027 smiling.
          </p>
        </div>

        <Surprise2027Sections />

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() =>
              navigateWithWarp(adminView ? "/promise?adminView=1" : "/promise")
            }
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-white uppercase shadow-[0_0_35px_rgba(212,175,55,0.35)] backdrop-blur-md transition hover:bg-amber-400/35"
          >
            <span>Continue to My Promise</span>
            <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

export default function SurprisePage() {
  return (
    <Suspense fallback={<PageShell><div /></PageShell>}>
      <SurprisePageInner />
    </Suspense>
  );
}
