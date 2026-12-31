"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Clock, Lock, MailOpen } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";

const OPEN_WHEN_LETTERS = [
  {
    id: "ow-miss",
    label: "Open when you miss me 💌",
    body: "Close your eyes for three seconds, smile, and remember I'm probably thinking about you right now too. Call or text me — no matter what time it is. 💛",
  },
  {
    id: "ow-sad",
    label: "Open when you're sad or stressed 🫂",
    body: "Take a deep breath, Lalli Maa. You don't have to carry everything alone. Lean on me today — I'm right here to listen and hold you through it. ❤️",
  },
  {
    id: "ow-sleep",
    label: "Open when you can't sleep 🌙",
    body: "Put your phone down after reading this, wrap up in your blanket, and know you are deeply loved, safe, and cherished every single night. ✨",
  },
  {
    id: "ow-mad",
    label: "Open when you're mad at me 😅",
    body: "Okay, I probably messed up something silly! I'm sorry, I never want to hurt you, and I owe you a coffee + a big hug to make you smile again. ☕💛",
  },
  {
    id: "ow-loved",
    label: "Open when you need a reminder ❤️",
    body: "You are my favorite person in 2026, my favorite person in 2027, and someone I never want to lose. Always remember how much you mean to me. 🌹",
  },
];

function OpenWhenPageInner() {
  const searchParams = useSearchParams();
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [openedLetters, setOpenedLetters] = useState<Record<string, boolean>>({});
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
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/45 bg-amber-400/15 text-amber-200">
            <Lock className="h-7 w-7" />
          </div>
          <p className="mt-6 text-xs tracking-[0.35em] text-amber-300/90 uppercase">
            Locked Until 2027 Arrives
          </p>
          <h1 className="mt-3 font-display text-3xl text-white sm:text-5xl">
            Letters Unlock at Midnight
          </h1>
          <button
            type="button"
            onClick={() => navigateWithWarp("/countdown")}
            className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/55 bg-amber-400/20 px-7 py-3.5 font-display text-xs tracking-[0.22em] text-white uppercase"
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
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200 uppercase">
            <MailOpen className="h-3.5 w-3.5 text-amber-300" />
            <span>Open When... · 2027 Envelopes</span>
          </div>
          <h1 className="mt-4 font-display text-3xl text-white sm:text-5xl">
            Letters For Every Mood, Kanmani 💌
          </h1>
          <p className="mx-auto mt-3 max-w-xl font-poetic text-xl text-slate-200">
            Whenever you need me during 2027, tap the envelope that matches your heart.
          </p>
        </div>

        <div className="grid w-full gap-4 sm:grid-cols-2">
          {OPEN_WHEN_LETTERS.map((letter) => {
            const isOpen = Boolean(openedLetters[letter.id]);
            return (
              <button
                key={letter.id}
                type="button"
                onClick={() =>
                  setOpenedLetters((prev) => ({ ...prev, [letter.id]: !prev[letter.id] }))
                }
                className={`cinematic-glass flex min-h-[140px] cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition ${
                  isOpen
                    ? "border-amber-300/65 bg-amber-400/15"
                    : "border-white/15 hover:border-amber-300/45"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm text-amber-100">{letter.label}</span>
                  <MailOpen className="h-4 w-4 shrink-0 text-amber-300" />
                </div>
                {isOpen ? (
                  <p className="mt-3 font-poetic text-lg leading-relaxed text-amber-50">
                    {letter.body}
                  </p>
                ) : (
                  <p className="mt-3 text-xs tracking-wider text-slate-400 uppercase">
                    Tap to unseal letter
                  </p>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() =>
              navigateWithWarp(adminView ? "/time-capsule?adminView=1" : "/time-capsule")
            }
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-white uppercase shadow-[0_0_35px_rgba(212,175,55,0.35)] transition hover:bg-amber-400/35"
          >
            <span>Continue to 2027 Time Capsule</span>
            <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

export default function OpenWhenPage() {
  return (
    <Suspense fallback={<PageShell><div /></PageShell>}>
      <OpenWhenPageInner />
    </Suspense>
  );
}
