"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Clock, Heart, Lock, Send, Sparkles, Star } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";
import { DEFAULT_SITE_CONTENT } from "@/lib/defaults";

const STAR_MOODS: Record<
  number,
  {
    emoji: string;
    label: string;
    subtext: string;
    auraColor: string;
    badgeBorder: string;
  }
> = {
  1: {
    emoji: "😢",
    label: "Very Sad",
    subtext: "Oh no... only 1 star? Tell me what went wrong, Lalli Maa 💧",
    auraColor: "radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 72%)",
    badgeBorder: "border-sky-400/45 bg-sky-500/10 text-sky-200",
  },
  2: {
    emoji: "😔",
    label: "A Little Sad",
    subtext: "A little sad... let me know how I can make it sweeter 😔",
    auraColor: "radial-gradient(circle, rgba(148,163,184,0.22) 0%, transparent 72%)",
    badgeBorder: "border-slate-400/45 bg-slate-500/10 text-slate-200",
  },
  3: {
    emoji: "🙂",
    label: "Gentle Smile",
    subtext: "An okay smile — glad you liked parts of it 🙂✨",
    auraColor: "radial-gradient(circle, rgba(251,191,36,0.18) 0%, transparent 72%)",
    badgeBorder: "border-amber-300/35 bg-amber-400/10 text-amber-100",
  },
  4: {
    emoji: "😊",
    label: "Warm & Happy",
    subtext: "Yay! Seeing your happy smile means everything 😊💛",
    auraColor: "radial-gradient(circle, rgba(251,191,36,0.26) 0%, transparent 72%)",
    badgeBorder: "border-amber-300/55 bg-amber-400/15 text-amber-100",
  },
  5: {
    emoji: "😍",
    label: "Loved It So Much!",
    subtext: "5 Stars!! You just made my entire 2027 shine, Kanmani 💛✨",
    auraColor:
      "radial-gradient(circle, rgba(244,114,182,0.28) 0%, rgba(251,191,36,0.2) 45%, transparent 74%)",
    badgeBorder: "border-rose-300/60 bg-rose-500/15 text-amber-100",
  },
};

function FeedbackContent() {
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const searchParams = useSearchParams();
  const adminView = searchParams.get("adminView") === "1" && isAdminSession;
  const celeb = bundle.content.celebration;

  const prefersReduced = useReducedMotion();
  const reduced =
    prefersReduced || bundle.content.website.animationLevel === "reduced";

  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [syncedNowMs, setSyncedNowMs] = useState<number>(() => Date.now());

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [authorName, setAuthorName] = useState<string>("Kanmani");
  const [message, setMessage] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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

  const activeStar = hoverRating || rating;
  const mood = STAR_MOODS[activeStar] ?? STAR_MOODS[5];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Please write a short note before sending.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || "Kanmani",
          rating,
          message: message.trim(),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Could not save your feedback.");
      }
      setSubmitted(true);
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your feedback.");
    } finally {
      setSubmitting(false);
    }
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
          <h1 className="font-display text-3xl text-white sm:text-4xl">
            Feedback Opens With 2027
          </h1>
          <p className="font-poetic text-xl leading-relaxed text-slate-200/90">
            This private note page opens automatically once the 2027 countdown hits midnight in{" "}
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
      <div className="mx-auto w-full max-w-3xl space-y-8 py-8 text-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200/85 uppercase">
            <Heart className="h-3.5 w-3.5 text-amber-300" />
            <span>Your Words Back To Me · Finale</span>
          </div>

          <h1 className="font-display text-3xl font-medium tracking-wide text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] sm:text-5xl">
            How Did This Surprise Feel, Kanmani? 💛
          </h1>

          <p className="mx-auto max-w-xl font-poetic text-xl text-slate-200 sm:text-2xl">
            Leave a rating and write whatever comes to your heart — your message goes straight to my private archive.
          </p>
        </div>

        <section className="cinematic-glass relative overflow-hidden rounded-3xl border border-amber-300/35 p-6 text-left sm:p-10">
          {submitted ? (
            <div className="space-y-5 py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-300/45 bg-emerald-500/20 text-emerald-200">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="font-poetic text-3xl text-white sm:text-4xl">
                Thank you for sharing your heart, {authorName || "Kanmani"}! 💛✨
              </h2>
              <p className="text-sm text-emerald-200">
                Your {rating}-star rating and private message have been saved safely.
              </p>

              {/* Next Date Mystery Clue (#7) */}
              {(() => {
                const promiseCfg =
                  bundle.content.promisePage ?? DEFAULT_SITE_CONTENT.promisePage!;
                return (
                  <div className="mx-auto mt-4 max-w-lg space-y-2 rounded-2xl border border-amber-300/45 bg-amber-400/15 p-5 text-center">
                    <p className="text-[11px] font-semibold tracking-[0.25em] text-amber-200 uppercase">
                      {promiseCfg.nextDateClueTitle || "Our First 2027 Date Mystery Clue 🎟️✨"}
                    </p>
                    <p className="font-poetic text-xl text-white">
                      {promiseCfg.nextDateClueText ||
                        "Save a relaxed evening soon — coffee, your favorite playlist, and a surprise waiting just for you."}
                    </p>
                    {promiseCfg.nextDateClueHint && (
                      <p className="text-xs text-amber-100/85">
                        {promiseCfg.nextDateClueHint}
                      </p>
                    )}
                  </div>
                );
              })()}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-6 py-2.5 text-xs tracking-wider text-amber-100 uppercase hover:bg-white/15"
                >
                  Write Another Note
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateWithWarp(adminView ? "/celebration?adminView=1" : "/celebration")
                  }
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/55 bg-amber-400/20 px-6 py-2.5 text-xs tracking-wider text-white uppercase hover:bg-amber-400/30"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                  Revisit 2027 Celebration
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Interactive Star Rating + Dynamic Expressive Mood Animation */}
              <div className="relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-black/45 p-6 text-center">
                {/* Mood Glow Background */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-all duration-500"
                  style={{ background: mood.auraColor }}
                />

                <span className="relative text-xs tracking-[0.24em] text-amber-200 uppercase">
                  Tap Stars to Rate This Experience
                </span>

                {/* Animated Reaction Stage for Stars 1 -> 5 */}
                <div className="relative flex h-24 items-center justify-center">
                  <motion.div
                    key={activeStar}
                    initial={{ scale: 0.65, opacity: 0, y: activeStar <= 2 ? -6 : 8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="relative select-none"
                  >
                    <motion.div
                      animate={
                        reduced
                          ? undefined
                          : activeStar === 1
                          ? {
                              y: [0, 5, 0],
                              rotate: [-5, 5, -5, 4, 0],
                            }
                          : activeStar === 2
                          ? {
                              x: [-4, 4, -4, 0],
                              rotate: [-4, 0, -4],
                            }
                          : activeStar === 3
                          ? {
                              y: [0, -4, 0],
                            }
                          : activeStar === 4
                          ? {
                              scale: [1, 1.1, 1],
                              y: [0, -8, 0],
                              rotate: [-3, 3, 0],
                            }
                          : {
                              scale: [1, 1.16, 1.04, 1.12, 1],
                              y: [0, -10, 0],
                              rotate: [0, -6, 6, 0],
                            }
                      }
                      transition={{
                        duration: activeStar <= 2 ? 2.0 : 1.5,
                        repeat: reduced ? 0 : Infinity,
                        ease: "easeInOut",
                      }}
                      className="relative text-6xl drop-shadow-[0_6px_22px_rgba(0,0,0,0.65)]"
                    >
                      {mood.emoji}

                      {/* Falling teardrop on 1 star */}
                      {!reduced && activeStar === 1 && (
                        <motion.span
                          initial={{ y: -2, opacity: 0 }}
                          animate={{ y: [0, 26], opacity: [0, 1, 0] }}
                          transition={{ duration: 1.35, repeat: Infinity, ease: "easeIn" }}
                          className="absolute -right-2 top-6 text-xl"
                        >
                          💧
                        </motion.span>
                      )}

                      {/* Floating stars/hearts on 4–5 stars */}
                      {!reduced && activeStar >= 4 && (
                        <>
                          <motion.span
                            animate={{ y: [-4, -24], opacity: [0, 1, 0], scale: [0.7, 1.15, 0.8] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                            className="absolute -left-5 -top-2 text-lg"
                          >
                            {activeStar === 5 ? "💖" : "✨"}
                          </motion.span>
                          <motion.span
                            animate={{ y: [-2, -26], opacity: [0, 1, 0], scale: [0.7, 1.2, 0.8] }}
                            transition={{
                              duration: 1.7,
                              delay: 0.45,
                              repeat: Infinity,
                              ease: "easeOut",
                            }}
                            className="absolute -right-5 -top-2 text-lg"
                          >
                            {activeStar === 5 ? "💛" : "⭐"}
                          </motion.span>
                        </>
                      )}
                    </motion.div>
                  </motion.div>
                </div>

                {/* Star Row */}
                <div className="relative flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const filled = starVal <= activeStar;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onMouseEnter={() => setHoverRating(starVal)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(starVal)}
                        aria-label={`Rate ${starVal} star${starVal > 1 ? "s" : ""}`}
                        className="cursor-pointer p-1.5 transition hover:scale-120"
                      >
                        <Star
                          className={`h-9 w-9 transition ${
                            filled
                              ? activeStar === 1
                                ? "fill-sky-300 text-sky-300 drop-shadow-[0_0_14px_rgba(56,189,248,0.65)]"
                                : activeStar === 2
                                ? "fill-slate-300 text-slate-300 drop-shadow-[0_0_10px_rgba(148,163,184,0.5)]"
                                : "fill-amber-300 text-amber-300 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]"
                              : "text-slate-500"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="relative space-y-1.5">
                  <span
                    className={`inline-block rounded-full border px-3.5 py-1 text-xs font-medium tracking-wider uppercase ${mood.badgeBorder}`}
                  >
                    {activeStar} / 5 Stars · {mood.label}
                  </span>
                  <p className="font-poetic text-lg text-slate-200">{mood.subtext}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] tracking-[0.2em] text-amber-200/85 uppercase">
                    Your Name / Nickname
                  </label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Kanmani / Lalli"
                    className="mt-1.5 w-full rounded-xl border border-amber-300/30 bg-black/55 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] tracking-[0.2em] text-amber-200/85 uppercase">
                    Write Whatever Is In Your Heart
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Did you love the lanterns, calendar, or our 2027 wishes? Write me anything..."
                    className="mt-1.5 w-full rounded-xl border border-amber-300/30 bg-black/55 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-rose-300">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-4 font-display text-xs tracking-[0.24em] text-white uppercase shadow-[0_0_32px_rgba(212,175,55,0.28)] transition hover:bg-amber-400/35 disabled:opacity-50"
              >
                <Send className="h-4 w-4 text-amber-200" />
                {submitting ? "Sending to Archive..." : "Send Feedback & Rating"}
              </button>
            </form>
          )}
        </section>
      </div>
    </PageShell>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={null}>
      <FeedbackContent />
    </Suspense>
  );
}
