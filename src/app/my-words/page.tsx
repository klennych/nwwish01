"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Feather,
  Heart,
  MailOpen,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getTextStyleClasses } from "@/lib/styleUtils";

function TypingParagraph({
  text,
  active,
  instant,
  onComplete,
}: {
  text: string;
  active: boolean;
  instant: boolean;
  onComplete?: () => void;
}) {
  const [shownCount, setShownCount] = useState(instant ? text.length : 0);
  const effectiveCount = instant ? text.length : shownCount;

  useEffect(() => {
    if (instant || !active) return;

    if (shownCount >= text.length) {
      onComplete?.();
      return;
    }

    const timer = window.setTimeout(() => {
      setShownCount((c) => Math.min(text.length, c + 3));
    }, 14);
    return () => window.clearTimeout(timer);
  }, [active, instant, onComplete, shownCount, text]);

  return (
    <span>
      {text.slice(0, effectiveCount)}
      {active && !instant && effectiveCount < text.length && (
        <span className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-amber-300 align-middle" />
      )}
    </span>
  );
}

export default function MyWordsPage() {
  const { bundle, navigateWithWarp } = useExperience();
  const prefersReduced = useReducedMotion();
  const reduced =
    prefersReduced || bundle.content.website.animationLevel === "reduced";

  const words = bundle.content.myWords;
  const messages = words.messages;
  const { fontClass, alignClass, glowClass, scaleClass } = getTextStyleClasses(words.style);

  const [revealedCount, setRevealedCount] = useState<number>(1);
  const [revealAllInstant, setRevealAllInstant] = useState<boolean>(Boolean(reduced));
  const [replayCount, setReplayCount] = useState<number>(0);
  const [letterOpen, setLetterOpen] = useState<boolean>(false);

  const hasMoreMessages = revealedCount < messages.length;

  const handleNextMessage = () => {
    if (revealedCount < messages.length) {
      setRevealedCount((c) => c + 1);
    } else {
      setLetterOpen(true);
    }
  };

  const handleRevealAll = () => {
    setRevealAllInstant(true);
    setRevealedCount(messages.length);
  };

  const handleReplaySequence = () => {
    setRevealAllInstant(false);
    setRevealedCount(1);
    setReplayCount((c) => c + 1);
    setLetterOpen(false);
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl space-y-12">
        {/* Title */}
        <section className={`pt-6 ${alignClass}`}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200/80 uppercase">
            <Heart className="h-3.5 w-3.5 text-amber-300" />
            <span>{words.subtitle}</span>
          </div>

          <h1
            className={`${fontClass} ${scaleClass} ${glowClass} text-white font-medium tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]`}
          >
            {words.title}
          </h1>
        </section>

        {/* Interactive Message Progression Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {messages.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Jump to message ${idx + 1}`}
                onClick={() => setRevealedCount(Math.max(revealedCount, idx + 1))}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  idx < revealedCount
                    ? "w-7 bg-amber-300 shadow-[0_0_12px_rgba(246,230,180,0.6)]"
                    : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRevealAll}
              className="cursor-pointer rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-amber-300/45 hover:text-amber-100"
            >
              Reveal All
            </button>
            <button
              type="button"
              onClick={handleReplaySequence}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-amber-300/45 hover:text-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay Typing
            </button>
          </div>
        </div>

        {/* Typed Emotional Messages */}
        <section className="space-y-5">
          {messages.slice(0, revealedCount).map((msg, idx) => {
            const isNewest = idx === revealedCount - 1;
            return (
              <motion.article
                key={msg.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="cinematic-glass relative overflow-hidden rounded-3xl p-6 sm:p-8"
              >
                <div className="pointer-events-none absolute -left-8 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-amber-400/10 blur-2xl" />
                <div className="flex items-center justify-between gap-3 text-[11px] tracking-[0.28em] text-amber-300/80 uppercase">
                  <span>{msg.note || `Note 0${idx + 1}`}</span>
                  <span>
                    0{idx + 1} / 0{messages.length}
                  </span>
                </div>
                <p className="mt-3 font-poetic text-2xl leading-relaxed text-amber-50 sm:text-3xl">
                  “
                  <TypingParagraph
                    key={`${msg.id}-${replayCount}`}
                    text={msg.text}
                    active={isNewest}
                    instant={revealAllInstant || !isNewest}
                  />
                  ”
                </p>
              </motion.article>
            );
          })}

          {hasMoreMessages && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleNextMessage}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/50 bg-gradient-to-r from-amber-500/20 to-amber-300/15 px-7 py-3.5 font-display text-xs tracking-[0.24em] text-amber-100 uppercase shadow-[0_0_32px_rgba(212,175,55,0.25)] transition hover:border-amber-200"
              >
                <span>Read Next Note ({revealedCount}/{messages.length})</span>
                <ChevronRight className="h-4 w-4 text-amber-300 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          )}
        </section>

        {/* Final Handwritten-Style Letter */}
        <section className="pt-4">
          {!letterOpen ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="cinematic-glass flex flex-col items-center rounded-3xl p-8 text-center sm:p-12"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/50 bg-gradient-to-br from-amber-500/30 to-amber-800/30 text-amber-200 shadow-[0_0_35px_rgba(212,175,55,0.35)]">
                <Feather className="h-7 w-7" />
              </div>
              <p className="mt-5 text-xs tracking-[0.28em] text-amber-300/80 uppercase">
                Final Keepsake Letter
              </p>
              <h2 className="mt-2 font-display text-2xl text-amber-50 sm:text-3xl">
                Sealed Until You Are Ready
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300/85">
                Open the final handwritten letter whenever you have finished reading the notes above.
              </p>
              <button
                type="button"
                onClick={() => {
                  setRevealedCount(messages.length);
                  setLetterOpen(true);
                }}
                className="mt-7 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/20 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-amber-100 uppercase shadow-[0_0_36px_rgba(212,175,55,0.3)] transition hover:bg-amber-400/30"
              >
                <MailOpen className="h-4 w-4 text-amber-200" />
                Open Handwritten Letter
              </button>
            </motion.div>
          ) : (
            <AnimatePresence>
              <motion.article
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-amber-200/30 bg-gradient-to-br from-[#14110b]/95 via-[#0b0e1e]/95 to-[#060916]/95 p-8 shadow-[0_30px_90px_rgba(0,0,0,0.75)] sm:p-12"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />
                <div className="mb-6 flex items-center justify-between border-b border-amber-200/15 pb-4">
                  <span className="inline-flex items-center gap-2 text-xs tracking-[0.25em] text-amber-300/85 uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    From My Heart · 2026 → 2027
                  </span>
                  <span className="font-handwritten text-xl text-amber-200/80">
                    Dec 31, 2026
                  </span>
                </div>

                <p className="font-handwritten text-3xl text-amber-200 sm:text-4xl">
                  {words.handwrittenLetter.salutation}
                </p>

                <p className="mt-6 whitespace-pre-line font-handwritten text-2xl leading-[1.7] text-amber-50/95 sm:text-3xl">
                  {words.handwrittenLetter.body}
                </p>

                <div className="mt-10 flex flex-col items-end">
                  <p className="font-handwritten text-3xl text-amber-300">
                    {words.handwrittenLetter.signature}
                  </p>
                </div>
              </motion.article>
            </AnimatePresence>
          )}
        </section>

        {/* Next Chapter CTA */}
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={() => navigateWithWarp("/countdown")}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/45 bg-white/[0.04] px-7 py-3.5 font-display text-xs tracking-[0.24em] text-amber-100 uppercase transition hover:border-amber-200 hover:bg-amber-400/15"
          >
            <span>Enter Final Countdown</span>
            <ArrowRight className="h-4 w-4 text-amber-300" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}
