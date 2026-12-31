"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, Clock, Heart, Lock, Sparkles } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";
import { DEFAULT_SITE_CONTENT } from "@/lib/defaults";

function PromisePageInner() {
  const searchParams = useSearchParams();
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const celeb = bundle.content.celebration;
  const promiseCfg = bundle.content.promisePage ?? DEFAULT_SITE_CONTENT.promisePage!;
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
            A Promise Reserved For 2027
          </h1>
          <p className="mt-4 max-w-lg font-poetic text-xl leading-relaxed text-slate-200">
            This chapter unlocks automatically when the 2027 countdown reaches zero.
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
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center space-y-10">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200 uppercase">
            <Heart className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
            <span>{promiseCfg.eyebrow}</span>
          </div>
          <h1 className="mt-4 font-display text-3xl text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl">
            {promiseCfg.title}
          </h1>
        </div>

        {/* Heartfelt Promise Cards */}
        <section className="w-full space-y-4">
          {promiseCfg.paragraphs.map((text, idx) => (
            <div
              key={idx}
              className="cinematic-glass flex items-start gap-4 rounded-3xl border border-amber-300/30 p-6 sm:p-8"
            >
              <Sparkles className="mt-1.5 h-5 w-5 shrink-0 text-amber-300" />
              <p className="font-poetic text-xl leading-relaxed text-amber-50 sm:text-2xl">
                {text}
              </p>
            </div>
          ))}
        </section>

        {/* Jesus Proverb & Blessing Section */}
        <section className="cinematic-glass w-full space-y-5 rounded-3xl border border-amber-300/45 p-6 text-center sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-4 py-1.5 text-[11px] tracking-[0.26em] text-amber-200 uppercase">
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            <span>{promiseCfg.jesusProverbTitle}</span>
          </div>

          {promiseCfg.jesusProverbImageUrl && (
            <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-amber-300/40 bg-black/50 shadow-[0_0_40px_rgba(246,230,180,0.2)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={promiseCfg.jesusProverbImageUrl}
                alt={promiseCfg.jesusProverbTitle}
                className="max-h-[420px] w-full object-contain"
              />
            </div>
          )}

          {promiseCfg.jesusProverbText ? (
            <blockquote className="mx-auto max-w-2xl font-poetic text-2xl leading-relaxed text-amber-100 italic sm:text-3xl">
              &ldquo;{promiseCfg.jesusProverbText}&rdquo;
            </blockquote>
          ) : (
            !promiseCfg.jesusProverbImageUrl && (
              <p className="mx-auto max-w-xl font-poetic text-lg text-slate-300/90">
                A special Jesus proverb &amp; blessing is being picked for you and will appear right here soon. ✝️💛
              </p>
            )
          )}

          {promiseCfg.jesusProverbCaption && (
            <p className="mx-auto max-w-xl text-sm tracking-wide text-amber-200/85">
              {promiseCfg.jesusProverbCaption}
            </p>
          )}
        </section>

        {/* Continue to Voice Note */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() =>
              navigateWithWarp(adminView ? "/voice-note?adminView=1" : "/voice-note")
            }
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-white uppercase shadow-[0_0_35px_rgba(212,175,55,0.35)] backdrop-blur-md transition hover:bg-amber-400/35"
          >
            <span>Continue to Voice Notes</span>
            <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

export default function PromisePage() {
  return (
    <Suspense fallback={<PageShell><div /></PageShell>}>
      <PromisePageInner />
    </Suspense>
  );
}
