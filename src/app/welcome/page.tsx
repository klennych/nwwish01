"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ArrowRight, Sparkles } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { getTextStyleClasses } from "@/lib/styleUtils";

export default function WelcomePage() {
  const router = useRouter();
  const { bundle, triggerSpaceWarp, startMusic } = useExperience();
  const prefersReduced = useReducedMotion();
  const reduced =
    prefersReduced || bundle.content.website.animationLevel === "reduced";

  const [isLeaving, setIsLeaving] = useState(false);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const greetingRef = useRef<HTMLHeadingElement | null>(null);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  const welcome = bundle.content.welcome;
  const { fontClass, alignClass, glowClass, scaleClass } = getTextStyleClasses(welcome.style);

  useEffect(() => {
    if (reduced) {
      if (curtainRef.current) curtainRef.current.style.opacity = "0";
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      // Start from complete darkness, slowly reveal stars & ambient golden aura
      tl.fromTo(
        curtainRef.current,
        { opacity: 1 },
        { opacity: 0, duration: 2.0, ease: "power2.inOut" }
      )
        .fromTo(
          auraRef.current,
          { opacity: 0, scale: 0.7 },
          { opacity: 1, scale: 1, duration: 2.2 },
          "-=1.4"
        )
        .fromTo(
          greetingRef.current,
          { opacity: 0, y: 26, filter: "blur(10px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.5 },
          "-=1.1"
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 20, filter: "blur(6px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4 },
          "-=0.45"
        )
        .fromTo(
          ctaRef.current,
          { opacity: 0, y: 16, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 1.1 },
          "-=0.35"
        );
    });

    return () => ctx.revert();
  }, [reduced]);

  const handleEnterStory = () => {
    if (isLeaving) return;
    setIsLeaving(true);
    startMusic();
    triggerSpaceWarp();
    window.setTimeout(() => {
      router.push("/2026");
    }, reduced ? 140 : 1120);
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-24">
      {/* Opening Blackout Curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 bg-[#010206]"
      />

      {/* Ambient Celestial Halo */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{
          background:
            "radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(29,59,148,0.16) 42%, rgba(3,6,18,0) 72%)",
          filter: "blur(18px)",
        }}
      />

      <motion.div
        animate={
          isLeaving && !reduced
            ? { opacity: 0, scale: 0.92, filter: "blur(8px)" }
            : { opacity: 1, scale: 1, filter: "blur(0px)" }
        }
        transition={{ duration: 0.48, ease: "easeIn" }}
        className={`relative z-10 mx-auto flex max-w-3xl flex-col items-center ${alignClass}`}
      >
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.32em] text-amber-200/80 uppercase backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>Prologue · 2026 → 2027</span>
        </div>

        <h1
          ref={greetingRef}
          className={`${fontClass} ${scaleClass} ${glowClass} text-white font-medium tracking-wide leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]`}
        >
          {welcome.greeting}
        </h1>

        <p
          ref={subtitleRef}
          className="mt-7 max-w-2xl font-poetic text-xl leading-relaxed text-slate-200/90 sm:text-2xl md:text-3xl"
        >
          {welcome.subtitle}
        </p>

        <div ref={ctaRef} className="mt-12 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={handleEnterStory}
            className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full border border-amber-300/50 bg-gradient-to-r from-amber-500/20 via-amber-300/15 to-amber-500/20 px-9 py-4 font-display text-xs tracking-[0.28em] text-amber-100 uppercase shadow-[0_0_45px_rgba(212,175,55,0.28)] backdrop-blur-md transition duration-500 hover:border-amber-200 hover:shadow-[0_0_65px_rgba(246,230,180,0.45)]"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/25 to-transparent transition duration-700 group-hover:translate-x-full" />
            <span className="relative">{welcome.ctaLabel}</span>
            <ArrowRight className="relative h-4 w-4 text-amber-300 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <span className="text-[11px] tracking-[0.25em] text-slate-400/80 uppercase">
            A Private Keepsake Archive
          </span>
        </div>
      </motion.div>

      {/* Delayed Cinematic Veil — lets the 3D planets fly close & past the camera first */}
      <AnimatePresence>
        {isLeaving && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, delay: reduced ? 0 : 0.72, ease: "easeInOut" }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#02040d]"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 2.4, opacity: [0, 0.8, 0] }}
              transition={{ duration: 0.5, delay: reduced ? 0 : 0.65 }}
              className="h-64 w-64 rounded-full bg-amber-300/30 blur-3xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
