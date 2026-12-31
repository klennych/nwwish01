"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Eye,
  Feather,
  Heart,
  Home,
  Hourglass,
  Images,
  Lock,
  MailOpen,
  Mic,
  Music,
  Pause,
  Play,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { getCountdownBreakdown } from "@/lib/dates";
import { useExperience } from "./ExperienceProvider";

const ALL_CHAPTERS = [
  { path: "/welcome", key: "welcome", label: "Welcome", short: "Home", icon: Home },
  { path: "/2026", key: "year2026", label: "2026", short: "2026", icon: Sparkles },
  { path: "/memories", key: "memories", label: "Memories", short: "Gallery", icon: Images },
  { path: "/my-words", key: "myWords", label: "Our Story", short: "Our Story", icon: Heart },
  { path: "/countdown", key: "countdown", label: "Countdown", short: "Countdown", icon: Clock },
  { path: "/celebration", key: "celebration", label: "2027", short: "2027", icon: Sparkles },
  { path: "/surprise", key: "surprise", label: "Surprise", short: "Surprise", icon: Sparkles },
  { path: "/promise", key: "promise", label: "Promise", short: "Promise", icon: Heart },
  { path: "/voice-note", key: "voiceNote", label: "Voice", short: "Voice", icon: Mic },
  { path: "/open-when", key: "openWhen", label: "Open When", short: "Letters", icon: MailOpen },
  { path: "/time-capsule", key: "timeCapsule", label: "Capsule", short: "Capsule", icon: Hourglass },
  { path: "/signature", key: "signature", label: "Signature", short: "Signature", icon: Feather },
  { path: "/feedback", key: "feedback", label: "Feedback", short: "Feedback", icon: Star },
] as const;

function NavigationChromeInner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { bundle, isAdminSession, isPlaying, ensureMusicStarted, toggleMusic, navigateWithWarp } =
    useExperience();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = menuPath === pathname;
  const isAdminViewParam = searchParams.get("adminView") === "1";

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const celeb = bundle.content.celebration;
  const countdownReached = getCountdownBreakdown(
    celeb.targetIso,
    celeb.timezone || "Asia/Kolkata",
    nowMs
  ).reached;
  const activeAdminView = isAdminSession && isAdminViewParam;
  const is2027Unlocked = countdownReached || activeAdminView;

  const formatTarget = (path: string) =>
    activeAdminView &&
    (path === "/celebration" ||
      path === "/surprise" ||
      path === "/promise" ||
      path === "/voice-note" ||
      path === "/open-when" ||
      path === "/time-capsule" ||
      path === "/signature" ||
      path === "/feedback")
      ? `${path}?adminView=1`
      : path;

  const pageVisibility = bundle.content.website.pageVisibility;
  const unlockedChapters = is2027Unlocked
    ? ALL_CHAPTERS
    : ALL_CHAPTERS.filter(
        (c) =>
          c.path !== "/celebration" &&
          c.path !== "/surprise" &&
          c.path !== "/promise" &&
          c.path !== "/voice-note" &&
          c.path !== "/open-when" &&
          c.path !== "/time-capsule" &&
          c.path !== "/signature" &&
          c.path !== "/feedback"
      );

  const chapters = activeAdminView
    ? unlockedChapters
    : unlockedChapters.filter((c) => pageVisibility?.[c.key] ?? true);

  const currentIdx = chapters.findIndex((c) => pathname === c.path);
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;
  const prevChapter = activeIndex > 0 ? chapters[activeIndex - 1] : null;
  const nextChapter = activeIndex < chapters.length - 1 ? chapters[activeIndex + 1] : null;
  const progressPct = ((activeIndex + 1) / chapters.length) * 100;

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    if (prevChapter) router.prefetch(prevChapter.path);
    if (nextChapter) router.prefetch(nextChapter.path);
  }, [pathname, prevChapter, nextChapter, router]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* Top Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-4 sm:px-8">
        <div className="pointer-events-auto flex items-center gap-3">
          <Link
            href="/welcome"
            className="cinematic-glass group flex items-center gap-2.5 rounded-full px-4 py-2 text-xs tracking-[0.2em] text-amber-100/90 uppercase transition hover:border-amber-300/50"
          >
            <span className="h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(246,230,180,0.9)]" />
            <span className="hidden sm:inline font-display">Kanmani · 2026 → 2027</span>
            <span className="sm:hidden font-display">2026 → 2027</span>
          </Link>

          {activeAdminView && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400/20 px-3 py-1.5 text-[11px] font-medium tracking-wider text-amber-100 backdrop-blur-md hover:bg-amber-400/30"
            >
              <Eye className="h-3.5 w-3.5" />
              Admin 2027 View · Back to Admin
            </Link>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {bundle.content.music.enabled && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isPlaying ? "Pause background music" : "Play background music"}
              className="cinematic-glass flex items-center gap-2 rounded-full px-3.5 py-2 text-xs text-amber-100/90 transition hover:border-amber-300/50 hover:text-amber-200 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 text-amber-300" />
              ) : (
                <Play className="h-3.5 w-3.5 text-amber-300" />
              )}
              <Music className="h-3.5 w-3.5 opacity-75" />
              <span className="hidden md:inline max-w-[140px] truncate">
                {isPlaying ? "Midnight Felt Piano" : "Play Piano"}
              </span>
            </button>
          )}

          <Link
            href="/admin"
            title="Administrator Panel"
            aria-label="Administrator Panel"
            className="cinematic-glass flex h-9 w-9 items-center justify-center rounded-full text-slate-300/80 transition hover:border-amber-300/50 hover:text-amber-200"
          >
            <Lock className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Bottom Floating Navigation Dock + Discreet Chapter Progress */}
      <nav
        aria-label="Story navigation"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-4 sm:pb-6"
      >
        {/* Mobile Chapter Drawer */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto sm:hidden w-full max-w-sm rounded-2xl border border-amber-300/35 bg-[#060b1e]/95 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[11px] font-medium tracking-[0.2em] text-amber-200/80 uppercase">
                Jump to Chapter
              </span>
              <button
                type="button"
                onClick={() => setMenuPath(null)}
                aria-label="Close chapter menu"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {chapters.map((chapter, idx) => {
                const Icon = chapter.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={chapter.path}
                    type="button"
                    onClick={() => {
                      setMenuPath(null);
                      if (
                        chapter.path === "/2026" ||
                        chapter.path === "/my-words" ||
                        pathname === "/welcome" ||
                        pathname === "/2026"
                      ) {
                        ensureMusicStarted();
                      }
                      navigateWithWarp(formatTarget(chapter.path));
                    }}
                    className={`flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      isActive
                        ? "border-amber-300/60 bg-amber-400/20 text-amber-100 shadow-[0_0_16px_rgba(212,175,55,0.2)]"
                        : "border-white/10 bg-white/[0.04] text-slate-200 hover:border-amber-300/35"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-amber-300" />
                    <span className="truncate">{chapter.short}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile Compact & Readable Dock */}
        <div className="pointer-events-auto cinematic-glass flex sm:hidden w-full max-w-sm items-center justify-between gap-2 rounded-full px-2 py-1.5">
          {prevChapter ? (
            <button
              type="button"
              onClick={() => {
                ensureMusicStarted();
                navigateWithWarp(formatTarget(prevChapter.path));
              }}
              aria-label={`Previous: ${prevChapter.label}`}
              className="flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-100 transition active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>
          ) : (
            <span className="flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-2 text-xs text-slate-500 cursor-not-allowed">
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => setMenuPath((prev) => (prev === pathname ? null : pathname))}
            className="flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/20 px-3 py-2 text-xs font-medium text-amber-100 shadow-[0_0_18px_rgba(212,175,55,0.22)]"
          >
            {(() => {
              const ActiveIcon = chapters[activeIndex]?.icon ?? Home;
              return <ActiveIcon className="h-3.5 w-3.5 shrink-0 text-amber-200" />;
            })()}
            <span className="truncate">{chapters[activeIndex]?.short ?? "Menu"}</span>
            <ChevronUp
              className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                mobileMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {nextChapter ? (
            <button
              type="button"
              onClick={() => {
                if (pathname === "/welcome" || pathname === "/2026") {
                  ensureMusicStarted();
                }
                navigateWithWarp(formatTarget(nextChapter.path));
              }}
              aria-label={`Next: ${nextChapter.label}`}
              className="flex min-h-[40px] cursor-pointer items-center gap-1 rounded-full border border-amber-300/40 bg-amber-400/15 px-3.5 py-2 text-xs font-medium text-amber-100 transition active:scale-95"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-2 text-xs text-slate-500 cursor-not-allowed">
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* Desktop Full Dock */}
        <div className="pointer-events-auto cinematic-glass hidden sm:flex max-w-full items-center gap-2 rounded-full px-3 py-2">
          {/* Previous Page */}
          {prevChapter ? (
            <button
              type="button"
              onClick={() => {
                ensureMusicStarted();
                navigateWithWarp(formatTarget(prevChapter.path));
              }}
              aria-label={`Previous: ${prevChapter.label}`}
              className="flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-amber-200"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden lg:inline">Prev</span>
            </button>
          ) : (
            <span className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-slate-600 cursor-not-allowed">
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden lg:inline">Prev</span>
            </span>
          )}

          {/* Core Route Links (centered sliding window so active + upcoming chapters never clip) */}
          <div className="flex items-center gap-1">
            {(() => {
              const windowSize = 7;
              const start = Math.max(
                0,
                Math.min(chapters.length - windowSize, activeIndex - Math.floor(windowSize / 2))
              );
              const end = Math.min(chapters.length, start + windowSize);
              const visibleSlice = chapters.slice(start, end);

              return (
                <>
                  {start > 0 && (
                    <button
                      type="button"
                      onClick={() => navigateWithWarp(formatTarget(chapters[start - 1].path))}
                      title={`Back to ${chapters[start - 1].label}`}
                      className="cursor-pointer rounded-full px-2 py-1.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-amber-200"
                    >
                      •••
                    </button>
                  )}

                  {visibleSlice.map((chapter) => {
                    const Icon = chapter.icon;
                    const isActive = chapter.path === chapters[activeIndex]?.path;
                    return (
                      <button
                        key={chapter.path}
                        type="button"
                        onClick={() => {
                          if (
                            chapter.path === "/2026" ||
                            chapter.path === "/my-words" ||
                            pathname === "/welcome" ||
                            pathname === "/2026"
                          ) {
                            ensureMusicStarted();
                          }
                          navigateWithWarp(formatTarget(chapter.path));
                        }}
                        className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition ${
                          isActive
                            ? "bg-gradient-to-r from-amber-400/25 via-amber-300/20 to-amber-500/25 text-amber-100 border border-amber-300/45 shadow-[0_0_20px_rgba(212,175,55,0.25)]"
                            : "text-slate-300/80 hover:bg-white/5 hover:text-amber-100"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{chapter.short}</span>
                      </button>
                    );
                  })}

                  {end < chapters.length && (
                    <button
                      type="button"
                      onClick={() => navigateWithWarp(formatTarget(chapters[end].path))}
                      title={`Forward to ${chapters[end].label}`}
                      className="cursor-pointer rounded-full px-2 py-1.5 text-xs text-slate-400 transition hover:bg-white/5 hover:text-amber-200"
                    >
                      •••
                    </button>
                  )}
                </>
              );
            })()}
          </div>

          {/* Next Page */}
          {nextChapter ? (
            <button
              type="button"
              onClick={() => {
                if (pathname === "/welcome" || pathname === "/2026") {
                  ensureMusicStarted();
                }
                navigateWithWarp(formatTarget(nextChapter.path));
              }}
              aria-label={`Next: ${nextChapter.label}`}
              className="flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-amber-200 transition hover:bg-amber-400/15"
            >
              <span className="hidden lg:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs text-slate-600 cursor-not-allowed">
              <span className="hidden lg:inline">Next</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </div>

        {/* Discreet Chapter Progress Indicator */}
        <div className="flex items-center gap-3 text-[10px] tracking-[0.25em] text-amber-100/60 uppercase">
          <span>
            Chapter 0{activeIndex + 1} / 0{chapters.length}
          </span>
          <div className="h-[2px] w-24 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-200 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </nav>
    </>
  );
}

export function NavigationChrome() {
  return (
    <Suspense fallback={null}>
      <NavigationChromeInner />
    </Suspense>
  );
}
