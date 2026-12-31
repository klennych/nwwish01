"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Lock,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Sunrise,
  Trash2,
} from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import {
  buildYearCalendar,
  formatDynamicDate,
  getLastSundayOfMonth,
} from "@/lib/dates";
import { getTextStyleClasses } from "@/lib/styleUtils";

const WEEKDAY_HEADERS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Year2026Page() {
  const { bundle, navigateWithWarp, ensureMusicStarted, refreshBundle } = useExperience();
  const story = bundle.content.story2026;
  const milestones = bundle.milestones;

  const { fontClass, alignClass, glowClass, scaleClass } = getTextStyleClasses(story.style);
  const yearMonths = useMemo(() => buildYearCalendar(2026), []);
  // Start on December 2026 so the final chapter highlights are immediately visible, with full Jan-Dec navigation
  const [selectedMonth, setSelectedMonth] = useState<number>(11);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Quick inline important-date writer (for signed-in Admin)
  const [quickTitle, setQuickTitle] = useState("");
  const [quickTag, setQuickTag] = useState("");
  const [quickMatter, setQuickMatter] = useState("");
  const [savingQuick, setSavingQuick] = useState(false);
  const [quickStatus, setQuickStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { authenticated?: boolean } | null) => {
        if (data?.authenticated) setIsAdmin(true);
      })
      .catch(() => {});
  }, []);

  const selectedDateMilestones = useMemo(
    () => (selectedDate ? milestones.filter((m) => m.date === selectedDate) : []),
    [milestones, selectedDate]
  );

  const handleQuickSaveDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !quickTitle.trim()) return;
    setSavingQuick(true);
    setQuickStatus(null);
    try {
      const res = await fetch("/api/admin/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          title: quickTitle.trim(),
          tag: quickTag.trim() || "Important Date ⭐",
          description: quickMatter.trim(),
          highlightType: "standard",
        }),
      });
      if (!res.ok) throw new Error("Could not save important date.");
      setQuickTitle("");
      setQuickTag("");
      setQuickMatter("");
      await refreshBundle();
      setQuickStatus("Saved & marked as an important date!");
    } catch (err) {
      setQuickStatus(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSavingQuick(false);
    }
  };

  const handleQuickDelete = async (id: string) => {
    const res = await fetch(`/api/admin/milestones?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshBundle();
    }
  };

  const activeMonthData = yearMonths[selectedMonth];
  const lastSundayDay = useMemo(() => getLastSundayOfMonth(2026, 11), []);
  const lastSundayDateLabel = useMemo(
    () => formatDynamicDate(`2026-12-${String(lastSundayDay).padStart(2, "0")}`),
    [lastSundayDay]
  );
  const finalDayDateLabel = useMemo(() => formatDynamicDate("2026-12-31"), []);

  const monthMilestones = useMemo(
    () => milestones.filter((m) => m.monthIndex === selectedMonth),
    [milestones, selectedMonth]
  );

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl space-y-14">
        {/* Hero Storytelling Header */}
        <section className={`mx-auto max-w-4xl pt-6 ${alignClass}`}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200/80 uppercase">
            <Calendar className="h-3.5 w-3.5 text-amber-300" />
            <span>{story.subtitle}</span>
          </div>

          <h1
            className={`${fontClass} ${scaleClass} ${glowClass} text-white font-medium tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]`}
          >
            {story.title}
          </h1>

          <p className="mt-6 font-poetic text-xl leading-relaxed text-slate-200/90 sm:text-2xl">
            {story.storyText}
          </p>
        </section>

        {/* Interactive Jan–Dec 2026 Calendar & Month Stepper */}
        <section className="cinematic-glass rounded-3xl p-5 sm:p-8">
          <div className="flex flex-col gap-5 border-b border-amber-200/15 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs tracking-[0.28em] text-amber-300/80 uppercase">
                2026 Living Calendar
              </p>
              <h2 className="mt-1 font-display text-2xl text-amber-50 sm:text-3xl">
                {activeMonthData.monthName} 2026
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  ensureMusicStarted();
                  setSelectedMonth((m) => (m === 0 ? 11 : m - 1));
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-slate-200 transition hover:border-amber-300/40 hover:text-amber-100"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev Month
              </button>
              <button
                type="button"
                onClick={() => {
                  ensureMusicStarted();
                  setSelectedMonth(11);
                }}
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs transition ${
                  selectedMonth === 11
                    ? "border-amber-300/60 bg-amber-400/20 text-amber-100"
                    : "border-white/15 bg-white/5 text-slate-300 hover:border-amber-300/40"
                }`}
              >
                Final Month · Dec 2026
              </button>
              <button
                type="button"
                onClick={() => {
                  ensureMusicStarted();
                  setSelectedMonth((m) => (m === 11 ? 0 : m + 1));
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-slate-200 transition hover:border-amber-300/40 hover:text-amber-100"
              >
                Next Month
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 12-Month Timeline Pills */}
          <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-12">
            {yearMonths.map((m) => {
              const isSelected = m.monthIndex === selectedMonth;
              const count = milestones.filter((ms) => ms.monthIndex === m.monthIndex).length;
              return (
                <button
                  key={m.monthName}
                  type="button"
                  onClick={() => {
                    ensureMusicStarted();
                    setSelectedMonth(m.monthIndex);
                  }}
                  className={`relative cursor-pointer rounded-xl border px-2 py-2.5 text-center transition ${
                    isSelected
                      ? "border-amber-300/70 bg-gradient-to-b from-amber-400/25 to-amber-500/10 text-amber-100 shadow-[0_0_24px_rgba(212,175,55,0.22)]"
                      : "border-white/10 bg-white/[0.02] text-slate-300/80 hover:border-amber-300/35 hover:text-amber-100"
                  }`}
                >
                  <div className="text-xs font-medium tracking-wider uppercase">
                    {m.shortName}
                  </div>
                  {count > 0 && (
                    <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-amber-300" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Animated Dynamic Calendar Grid */}
          <div className="mt-7 grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMonthData.monthIndex}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                  className="rounded-2xl border border-white/10 bg-[#040818]/80 p-4 sm:p-5"
                >
                  <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium tracking-widest text-amber-200/70 uppercase">
                    {WEEKDAY_HEADERS.map((wd) => (
                      <div key={wd} className="py-1.5">
                        {wd}
                      </div>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-1.5">
                    {Array.from({ length: activeMonthData.firstWeekday }).map((_, i) => (
                      <div key={`empty-${i}`} className="aspect-square" />
                    ))}

                    {activeMonthData.days.map((cell) => {
                      const hasMilestone = milestones.some((ms) => ms.date === cell.dateStr);
                      const isSelectedDay = selectedDate === cell.dateStr;
                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          onClick={() => {
                            ensureMusicStarted();
                            setSelectedDate(cell.dateStr);
                            setQuickStatus(null);
                          }}
                          title={`${cell.weekdayName}, ${activeMonthData.monthName} ${cell.day}, 2026 — Click to view or mark important`}
                          className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border text-xs transition ${
                            isSelectedDay
                              ? "ring-2 ring-amber-200 border-amber-200 bg-amber-400/35 font-bold text-white shadow-[0_0_24px_rgba(251,191,36,0.55)]"
                              : cell.isFinalDayOfYear
                              ? "border-amber-200 bg-gradient-to-br from-amber-300/35 to-amber-600/25 font-semibold text-amber-50 shadow-[0_0_24px_rgba(246,230,180,0.4)] hover:border-amber-100"
                              : cell.isLastSundayOfYear
                              ? "border-amber-400/80 bg-amber-400/20 font-semibold text-amber-100 shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:border-amber-200"
                              : hasMilestone
                              ? "border-amber-300/75 bg-amber-400/20 font-semibold text-amber-50 shadow-[0_0_16px_rgba(212,175,55,0.28)] hover:border-amber-200"
                              : cell.isSunday
                              ? "border-white/5 bg-white/[0.03] text-amber-200/80 hover:border-amber-300/40"
                              : "border-white/5 bg-white/[0.015] text-slate-300 hover:border-amber-300/40 hover:text-white"
                          }`}
                        >
                          <span>{cell.day}</span>
                          {cell.isLastSundayOfYear && (
                            <span className="mt-0.5 text-[8px] tracking-wider text-amber-200 uppercase">
                              Last Sun
                            </span>
                          )}
                          {cell.isFinalDayOfYear && (
                            <span className="mt-0.5 text-[8px] tracking-wider text-amber-100 uppercase">
                              Finale
                            </span>
                          )}
                          {hasMilestone && !cell.isLastSundayOfYear && !cell.isFinalDayOfYear && (
                            <span className="mt-0.5 text-[8px] tracking-wider text-amber-200 uppercase">
                              ★ Imp
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Selected Date Inspector / Selected Month Milestones */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-2">
              {selectedDate && (
                <div className="space-y-3 rounded-2xl border border-amber-300/45 bg-amber-400/10 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] text-amber-200 uppercase">
                      <Bookmark className="h-3.5 w-3.5 text-amber-300" />
                      {formatDynamicDate(selectedDate)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="cursor-pointer text-[11px] text-slate-300 hover:text-white"
                    >
                      Close
                    </button>
                  </div>

                  {selectedDateMilestones.length > 0 && (
                    <div className="space-y-2">
                      {selectedDateMilestones.map((ms) => (
                        <div
                          key={ms.id}
                          className="rounded-xl border border-amber-300/30 bg-black/45 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] tracking-wider text-amber-300 uppercase">
                                {ms.tag || "Important Date"}
                              </span>
                              <p className="font-poetic text-lg text-white">{ms.title}</p>
                            </div>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => void handleQuickDelete(ms.id)}
                                title="Remove important date"
                                className="cursor-pointer rounded p-1 text-rose-300 hover:bg-rose-500/20"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          {ms.description && (
                            <p className="mt-1 text-xs leading-relaxed text-slate-200">
                              {ms.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {isAdmin ? (
                    <form onSubmit={handleQuickSaveDate} className="space-y-2.5 border-t border-amber-300/20 pt-3">
                      <p className="text-[10px] font-medium tracking-[0.2em] text-amber-200 uppercase">
                        Mark Important Date & Write Matter
                      </p>
                      <input
                        type="text"
                        required
                        value={quickTitle}
                        onChange={(e) => setQuickTitle(e.target.value)}
                        placeholder="Title (e.g. Our Special Day ⭐)"
                        className="w-full rounded-lg border border-amber-300/30 bg-black/55 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={quickTag}
                        onChange={(e) => setQuickTag(e.target.value)}
                        placeholder="Tag (optional, e.g. Best Memory)"
                        className="w-full rounded-lg border border-amber-300/30 bg-black/55 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={quickMatter}
                        onChange={(e) => setQuickMatter(e.target.value)}
                        placeholder="Write what happened or why this date matters..."
                        className="w-full rounded-lg border border-amber-300/30 bg-black/55 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
                      />
                      {quickStatus && (
                        <p className="text-[11px] text-amber-200">{quickStatus}</p>
                      )}
                      <button
                        type="submit"
                        disabled={savingQuick}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-400/25 px-3 py-2 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-amber-400/35"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {savingQuick ? "Saving..." : "Mark Important Date"}
                      </button>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
                      <span>
                        {selectedDateMilestones.length === 0
                          ? "No note saved for this date yet."
                          : "Saved memory on this date."}
                      </span>
                      <Link
                        href="/admin?tab=timeline"
                        className="inline-flex items-center gap-1 text-amber-200 underline hover:text-amber-100"
                      >
                        <Lock className="h-3 w-3" />
                        Admin: Mark / Write
                      </Link>
                    </div>
                  )}
                </div>
              )}
              <div className="space-y-3">
                <h3 className="font-display text-sm tracking-[0.22em] text-amber-200/90 uppercase">
                  Moments in {activeMonthData.monthName}
                </h3>
                {monthMilestones.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-sm leading-relaxed text-slate-300/80">
                    No pinned milestone in {activeMonthData.monthName} yet. You can add special dates and photos to any month from the Admin Timeline Studio.
                  </div>
                ) : (
                  monthMilestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="rounded-2xl border border-amber-300/25 bg-white/[0.03] p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] tracking-wider text-amber-300/90 uppercase">
                        <span>{formatDynamicDate(ms.date)}</span>
                        {ms.tag && (
                          <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px]">
                            {ms.tag}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1.5 font-poetic text-xl text-amber-50">
                        {ms.title}
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed text-slate-300/90">
                        {ms.description}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-500/10 to-blue-900/15 p-4 text-xs leading-relaxed text-slate-300">
                <span className="font-medium text-amber-200">Dynamic Calendar Verification:</span>{" "}
                Every weekday in this 2026 calendar is calculated directly from UTC calendar arithmetic — confirming{" "}
                <strong className="text-amber-100">{lastSundayDateLabel}</strong> as the final Sunday and{" "}
                <strong className="text-amber-100">{finalDayDateLabel}</strong> as the final day of 2026.
              </div>
            </div>
          </div>
        </section>

        {/* Highlighted Final Chapter Cards: Last Sunday Dec 27 & Dec 31 Morning/Evening */}
        <section className="grid gap-6 md:grid-cols-2">
          {/* Last Sunday Morning of 2026 */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="cinematic-glass relative overflow-hidden rounded-3xl p-7"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl" />
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-[11px] tracking-[0.2em] text-amber-200 uppercase">
              <Sunrise className="h-3.5 w-3.5" />
              <span>{lastSundayDateLabel}</span>
            </div>
            <h3 className="mt-4 font-display text-2xl text-amber-100">
              {story.lastSundayTitle}
            </h3>
            <p className="mt-3 font-poetic text-lg leading-relaxed text-slate-200/90">
              {story.lastSundayNote}
            </p>
          </motion.div>

          {/* Final Day: December 31, 2026 — Morning & Evening */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="cinematic-glass relative overflow-hidden rounded-3xl p-7"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl" />
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-[11px] tracking-[0.2em] text-amber-200 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{finalDayDateLabel}</span>
            </div>
            <h3 className="mt-4 font-display text-2xl text-amber-100">
              {story.finalDayTitle}
            </h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200/90">
              <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <Sun className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <p>{story.finalMorningNote}</p>
              </div>
              <div className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <Moon className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                <p>{story.finalEveningNote}</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Full Chronological 2026 Timeline */}
        <section className="space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs tracking-[0.28em] text-amber-300/80 uppercase">
                Year in Review
              </p>
              <h2 className="mt-1 font-display text-2xl text-amber-50 sm:text-3xl">
                2026 Milestone Chronicle
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                ensureMusicStarted();
                navigateWithWarp("/memories");
              }}
              className="inline-flex cursor-pointer items-center gap-2 text-xs tracking-[0.2em] text-amber-200 uppercase transition hover:text-amber-100"
            >
              <span>Continue to Memory Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="relative space-y-6 border-l border-amber-300/25 pl-6 sm:pl-8">
            {milestones.map((ms, index) => (
              <motion.article
                key={ms.id}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
                className="cinematic-glass relative rounded-2xl p-5 sm:p-6"
              >
                <span
                  className={`absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#030612] sm:-left-[39px] ${
                    ms.highlightType === "final-day"
                      ? "bg-amber-200 shadow-[0_0_16px_rgba(246,230,180,0.9)]"
                      : ms.highlightType === "last-sunday"
                      ? "bg-amber-400 shadow-[0_0_14px_rgba(212,175,55,0.8)]"
                      : "bg-sky-300/80"
                  }`}
                />
                <div className="grid gap-6 md:grid-cols-2 md:items-center">
                  <div className={ms.mediaUrl ? "" : "md:col-span-2"}>
                    <div className="flex flex-wrap items-center gap-2 text-xs tracking-wider text-amber-300/90 uppercase">
                      <span>{formatDynamicDate(ms.date)}</span>
                      {ms.tag && (
                        <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px]">
                          {ms.tag}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 font-poetic text-2xl text-white sm:text-3xl">
                      {ms.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                      {ms.description}
                    </p>
                  </div>

                  {ms.mediaUrl && (
                    <div className="overflow-hidden rounded-2xl border border-amber-300/20 bg-black/50 shadow-xl">
                      {ms.mediaType === "video" ? (
                        <video
                          src={ms.mediaUrl}
                          controls
                          preload="metadata"
                          className="h-64 w-full object-cover sm:h-80"
                        />
                      ) : (
                        <img
                          src={ms.mediaUrl}
                          alt={ms.title}
                          loading="lazy"
                          className="h-64 w-full object-cover sm:h-80"
                        />
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
