"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Coffee,
  ExternalLink,
  Heart,
  Images,
  Music,
  Sparkles,
} from "lucide-react";
import { formatDynamicDate } from "@/lib/dates";
import { primeFireworkAudio } from "@/lib/fireworkAudio";
import type {
  Album,
  MemoryItem,
  MusicTrack,
  SiteContent,
  TimelineMilestone,
} from "@/lib/types";

interface Props {
  adminEmail: string;
  content: SiteContent;
  albums: Album[];
  memories: MemoryItem[];
  allMemoriesCount: number;
  milestones: TimelineMilestone[];
  tracks: MusicTrack[];
}

export function AdminSiteViewer({
  adminEmail,
  content,
  albums,
  memories,
  allMemoriesCount,
  milestones,
  tracks,
}: Props) {
  const router = useRouter();
  const [launchingLive2027, setLaunchingLive2027] = useState(false);

  const openUnlockedLive2027 = async () => {
    primeFireworkAudio();
    setLaunchingLive2027(true);
    try {
      await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "preview-on" }),
      });
      router.push("/celebration?adminView=1");
    } finally {
      setLaunchingLive2027(false);
    }
  };

  const openNormalSiteWithout2027 = async () => {
    await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preview-off" }),
    });
    window.open("/welcome", "_blank", "noopener,noreferrer");
  };

  const celebrationFrames =
    memories.filter((m) => !m.isSample && m.mediaType === "image").length > 0
      ? memories
          .filter((m) => !m.isSample && m.mediaType === "image")
          .slice(0, 3)
          .map((m) => ({ id: m.id, src: m.mediaUrl, label: m.title }))
      : [
          { id: "c1", src: "/samples/celebration-coffee.svg", label: "A Slow Coffee Date Together" },
          { id: "c2", src: "/samples/celebration-lanterns.svg", label: "Lanterns Rising For Us" },
          { id: "c3", src: "/samples/celebration-2027.svg", label: "Our Special 2027" },
        ];

  return (
    <main className="relative z-10 min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Top Admin Site Bar */}
        <header className="cinematic-glass flex flex-col justify-between gap-4 rounded-3xl p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] tracking-[0.26em] text-amber-300/85 uppercase">
              Protected Admin Full-Site View · Signed in as {adminEmail}
            </p>
            <h1 className="mt-1 font-display text-2xl gold-gradient-text sm:text-3xl">
              Complete 2026 → 2027 Site Preview (With 2027 Unlocked)
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Only visible to you as admin. Public visitors still see 2027 locked until countdown hits zero.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs text-amber-100 transition hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Admin Dashboard
            </Link>
            <button
              type="button"
              onClick={openNormalSiteWithout2027}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs text-slate-200 transition hover:border-amber-300/40"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Normal Site (No 2027)
            </button>
            <button
              type="button"
              disabled={launchingLive2027}
              onClick={openUnlockedLive2027}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-4 py-2 text-xs font-medium text-amber-100 transition hover:bg-amber-400/35"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {launchingLive2027 ? "Opening..." : "Launch Interactive 3D 2027 Page"}
            </button>
          </div>
        </header>

        {/* Chapter 1: /welcome */}
        <section className="cinematic-glass space-y-3 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="text-xs tracking-[0.25em] text-amber-300 uppercase">
              Chapter 1 · /welcome · ☀️ Sun
            </span>
            <Link href="/admin?tab=content" className="text-xs text-amber-200 underline">
              Edit in Admin
            </Link>
          </div>
          <h2 className="font-poetic text-3xl text-amber-50 sm:text-4xl">
            {content.welcome.greeting}
          </h2>
          <p className="font-poetic text-xl text-slate-200">{content.welcome.subtitle}</p>
          <span className="inline-block rounded-full border border-amber-300/40 bg-amber-400/15 px-4 py-1.5 text-xs tracking-widest text-amber-100 uppercase">
            {content.welcome.ctaLabel}
          </span>
        </section>

        {/* Chapter 2: /2026 */}
        <section className="cinematic-glass space-y-5 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.25em] text-amber-300 uppercase">
              <Calendar className="h-3.5 w-3.5" />
              Chapter 2 · /2026 · 🌕 Venus
            </span>
            <Link href="/admin?tab=timeline" className="text-xs text-amber-200 underline">
              Edit Dates & Matter
            </Link>
          </div>
          <h2 className="font-display text-2xl text-amber-50 sm:text-3xl">
            {content.story2026.title}
          </h2>
          <p className="font-poetic text-xl leading-relaxed text-slate-200">
            {content.story2026.storyText}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-slate-200">
              <p className="font-medium text-amber-200">{content.story2026.lastSundayTitle}</p>
              <p className="mt-1">{content.story2026.lastSundayNote}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-slate-200">
              <p className="font-medium text-amber-200">{content.story2026.finalDayTitle}</p>
              <p className="mt-1">{content.story2026.finalMorningNote}</p>
              <p className="mt-1">{content.story2026.finalEveningNote}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {milestones.map((ms) => (
              <div
                key={ms.id}
                className="rounded-2xl border border-amber-300/20 bg-black/30 p-4 text-xs"
              >
                <p className="text-amber-300 uppercase">{formatDynamicDate(ms.date)}</p>
                <p className="mt-1 font-poetic text-lg text-amber-50">{ms.title}</p>
                <p className="mt-1 text-slate-300">{ms.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chapter 3: /memories */}
        <section className="cinematic-glass space-y-5 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.25em] text-amber-300 uppercase">
              <Images className="h-3.5 w-3.5" />
              Chapter 3 · /memories · 🌍 Earth & Moon ({albums.length} albums · {allMemoriesCount} uploaded)
            </span>
            <Link href="/admin?tab=media" className="text-xs text-amber-200 underline">
              Upload / Edit / Hide Gallery
            </Link>
          </div>
          <h2 className="font-display text-2xl text-amber-50 sm:text-3xl">
            {content.memoriesPage.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memories.map((m) => (
              <div
                key={m.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-black/35 p-3"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-black">
                  {m.mediaType === "video" ? (
                    <video src={m.mediaUrl} controls preload="metadata" className="h-full w-full object-cover" />
                  ) : (
                    <img src={m.mediaUrl} alt={m.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <p className="mt-2 text-[11px] text-amber-300">{m.date}</p>
                <p className="font-poetic text-xl text-amber-50">{m.title}</p>
                <p className="mt-1 text-xs text-slate-300">{m.caption}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Chapter 4: /my-words */}
        <section className="cinematic-glass space-y-5 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.25em] text-amber-300 uppercase">
              <Heart className="h-3.5 w-3.5" />
              Chapter 4 · /my-words · 🔴 Mars
            </span>
            <Link href="/admin?tab=content" className="text-xs text-amber-200 underline">
              Edit Paragraphs & Letter
            </Link>
          </div>
          <h2 className="font-display text-2xl text-amber-50 sm:text-3xl">
            {content.myWords.title}
          </h2>
          <div className="space-y-3">
            {content.myWords.messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl border border-white/10 bg-black/30 p-4"
              >
                <p className="text-[11px] tracking-wider text-amber-300 uppercase">{msg.note}</p>
                <p className="mt-1.5 font-poetic text-xl leading-relaxed text-amber-50">
                  {msg.text}
                </p>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-amber-300/30 bg-black/40 p-6">
            <p className="font-handwritten text-2xl text-amber-200">
              {content.myWords.handwrittenLetter.salutation}
            </p>
            <p className="mt-3 whitespace-pre-line font-handwritten text-xl leading-relaxed text-amber-50">
              {content.myWords.handwrittenLetter.body}
            </p>
            <p className="mt-4 text-right font-handwritten text-2xl text-amber-300">
              {content.myWords.handwrittenLetter.signature}
            </p>
          </div>
        </section>

        {/* Chapter 5: /countdown */}
        <section className="cinematic-glass space-y-3 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.25em] text-amber-300 uppercase">
              <Clock className="h-3.5 w-3.5" />
              Chapter 5 · /countdown · 🪐 Jupiter
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-300">
              <Music className="h-3.5 w-3.5 text-amber-300" />
              {tracks.find((t) => t.isDefault)?.title || "Midnight Felt Piano"}
            </span>
          </div>
          <h2 className="font-display text-2xl text-amber-50">{content.countdownPage.title}</h2>
          <p className="font-poetic text-xl text-slate-200">{content.countdownPage.poeticMessage}</p>
          <p className="text-xs text-amber-200">
            Target: {content.celebration.targetIso} · Timezone: {content.celebration.timezone}
          </p>
        </section>

        {/* Chapter 6: /celebration — Full Unlocked 2027 Inside View */}
        <section className="cinematic-glass space-y-6 rounded-3xl border-amber-300/45 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.25em] text-amber-200 uppercase">
              <Sparkles className="h-4 w-4 text-amber-300" />
              Chapter 6 · /celebration (2027 Inside View) · 🪐 Saturn + 3D Lanterns
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openUnlockedLive2027}
                className="cursor-pointer rounded-full border border-amber-300/60 bg-amber-400/20 px-4 py-1.5 text-xs font-medium text-amber-100"
              >
                Open Live 3D /celebration ↗
              </button>
              <Link href="/admin?tab=celebration" className="text-xs text-amber-200 underline">
                Edit 2027 Matter
              </Link>
            </div>
          </div>

          <div className="space-y-3 text-center">
            <h2 className="font-display text-3xl gold-gradient-text sm:text-5xl">
              {content.celebration.greeting}
            </h2>
            <p className="mx-auto max-w-3xl font-poetic text-2xl text-amber-50">
              {content.celebration.blessing}
            </p>
            <div className="mx-auto max-w-2xl rounded-2xl border border-amber-300/25 bg-black/35 p-5">
              <p className="font-poetic text-xl text-slate-100">
                “{content.celebration.personalMessage}”
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {celebrationFrames.map((f) => (
              <div key={f.id} className="rounded-2xl border border-white/10 bg-black/35 p-2.5">
                <img
                  src={f.src}
                  alt={f.label}
                  className="aspect-[3/2] w-full rounded-xl object-cover"
                />
                <p className="mt-2 text-center font-poetic text-lg text-amber-100">{f.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-xs tracking-widest text-amber-200 uppercase">
              <Coffee className="h-3.5 w-3.5" />
              What I Want For Us In 2027
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {(content.celebration.wishes2027 ?? []).map((wish, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/30 p-4"
                >
                  <Heart className="mt-1 h-4 w-4 shrink-0 text-amber-300" />
                  <p className="font-poetic text-lg text-amber-50">{wish}</p>
                </div>
              ))}
            </div>
          </div>

          {(content.celebration.stories2027 ?? []).length > 0 && (
            <div className="space-y-3">
              <p className="text-center text-xs tracking-widest text-amber-200 uppercase">
                Our 2027 Stories & Chapters ({content.celebration.stories2027!.length})
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {content.celebration.stories2027!.map((st) => (
                  <div
                    key={st.id}
                    className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-1.5"
                  >
                    <p className="text-[11px] tracking-wider text-amber-300 uppercase">
                      {st.moodEmoji} {st.chapterTag}
                    </p>
                    <p className="font-display text-base text-amber-50">{st.title}</p>
                    <p className="font-poetic text-base leading-relaxed text-slate-200">
                      {st.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(content.celebration.promises2027 ?? []).length > 0 && (
            <div className="space-y-3">
              <p className="text-center text-xs tracking-widest text-amber-200 uppercase">
                2027 Sealed Promises ({content.celebration.promises2027!.length})
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {content.celebration.promises2027!.map((pr) => (
                  <div
                    key={pr.id}
                    className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-1"
                  >
                    <p className="font-display text-sm text-amber-100">
                      {pr.emoji} {pr.frontTitle}
                    </p>
                    <p className="font-poetic text-base text-slate-200">{pr.backMessage}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(content.celebration.bucketList2027 ?? []).length > 0 && (
            <div className="space-y-3">
              <p className="text-center text-xs tracking-widest text-amber-200 uppercase">
                2027 Bucket List ({content.celebration.bucketList2027!.length})
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {content.celebration.bucketList2027!.map((bk) => (
                  <div
                    key={bk.id}
                    className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-1"
                  >
                    <p className="text-[10px] tracking-widest text-amber-300 uppercase">
                      {bk.seasonTag}
                    </p>
                    <p className="font-display text-sm text-amber-50">
                      {bk.emoji} {bk.title}
                    </p>
                    <p className="font-poetic text-sm text-slate-300">{bk.subtitle}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
