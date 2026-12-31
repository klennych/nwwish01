"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Clock, Hourglass, Lock, Send, Unlock } from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";

interface TimeCapsuleItem {
  id: string;
  senderName: string;
  unlockAt: string;
  createdAt: string;
  unlocked: boolean;
  message: string | null;
}

function formatRemaining(targetIso: string, nowMs: number) {
  const diff = Math.max(0, new Date(targetIso).getTime() - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { reached: diff <= 0, days, hours, minutes, seconds };
}

function TimeCapsulePageInner() {
  const searchParams = useSearchParams();
  const { bundle, isAdminSession, navigateWithWarp } = useExperience();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const celeb = bundle.content.celebration;
  const adminView = isAdminSession && searchParams.get("adminView") === "1";

  const [capsules, setCapsules] = useState<TimeCapsuleItem[]>([]);
  const [senderName, setSenderName] = useState("Kanmani");
  const [unlockDateTime, setUnlockDateTime] = useState("2027-12-31T23:59");
  const [secretMessage, setSecretMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCapsules = async () => {
    try {
      const res = await fetch("/api/time-capsule", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { capsules?: TimeCapsuleItem[] };
        if (data.capsules) setCapsules(data.capsules);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/time-capsule", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ capsules?: TimeCapsuleItem[] }>) : null))
      .then((data) => {
        if (!cancelled && data?.capsules) setCapsules(data.capsules);
      })
      .catch(() => {});
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  // Re-fetch automatically when any capsule hits 0 so its unlocked message loads
  const anyJustUnlocked = capsules.some(
    (c) => !c.unlocked && new Date(c.unlockAt).getTime() <= nowMs
  );
  useEffect(() => {
    if (!anyJustUnlocked) return;
    let cancelled = false;
    fetch("/api/time-capsule", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ capsules?: TimeCapsuleItem[] }>) : null))
      .then((data) => {
        if (!cancelled && data?.capsules) setCapsules(data.capsules);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [anyJustUnlocked]);

  const handleSealCapsule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretMessage.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/time-capsule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: senderName.trim() || "Kanmani",
          message: secretMessage.trim(),
          unlockAt: new Date(unlockDateTime).toISOString(),
        }),
      });
      if (res.ok) {
        setSecretMessage("");
        await loadCapsules();
      }
    } finally {
      setSaving(false);
    }
  };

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
            Time Capsule Unlocks at Midnight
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
            <Hourglass className="h-3.5 w-3.5 text-amber-300" />
            <span>2027 Time Capsule · Secret Lock</span>
          </div>
          <h1 className="mt-4 font-display text-3xl text-white sm:text-5xl">
            Seal A Secret Until Its Timer Ends ⏳💛
          </h1>
          <p className="mx-auto mt-3 max-w-xl font-poetic text-xl text-slate-200">
            Every capsule stays locked behind its own countdown timer until the exact unlock date — only Admin can peek inside early!
          </p>
        </div>

        {/* Create New Time Capsule */}
        <form
          onSubmit={handleSealCapsule}
          className="cinematic-glass w-full space-y-4 rounded-3xl border border-amber-300/35 p-6 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                Your Name
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 text-sm text-white focus:border-amber-300/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                Unlock Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={unlockDateTime}
                onChange={(e) => setUnlockDateTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 text-sm text-white focus:border-amber-300/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
              Secret Time Capsule Message
            </label>
            <textarea
              rows={3}
              value={secretMessage}
              onChange={(e) => setSecretMessage(e.target.value)}
              placeholder="Write a secret message or wish for the future..."
              className="mt-1.5 w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-300/60 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving || !secretMessage.trim()}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/55 bg-amber-400/20 px-6 py-2.5 text-xs font-medium tracking-wider text-amber-100 uppercase hover:bg-amber-400/30 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {saving ? "Sealing..." : "Seal New Time Capsule"}
          </button>
        </form>

        {/* Sealed Capsules List (each with its own separate countdown) */}
        {capsules.length > 0 && (
          <section className="w-full space-y-4">
            <h2 className="font-display text-sm tracking-[0.25em] text-amber-200 uppercase">
              Sealed Capsules ({capsules.length})
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {capsules.map((cap) => {
                const rem = formatRemaining(cap.unlockAt, nowMs);
                const revealed = cap.unlocked && cap.message !== null;
                return (
                  <div
                    key={cap.id}
                    className={`cinematic-glass space-y-3 rounded-2xl border p-5 ${
                      revealed ? "border-emerald-300/45 bg-emerald-500/10" : "border-amber-300/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm text-white">{cap.senderName}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 text-[10px] tracking-wider text-amber-200 uppercase">
                        {revealed ? (
                          <>
                            <Unlock className="h-3 w-3 text-emerald-300" />
                            Unlocked
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3 text-amber-300" />
                            Locked
                          </>
                        )}
                      </span>
                    </div>

                    {revealed ? (
                      <p className="font-poetic text-lg leading-relaxed text-amber-50">
                        {cap.message}
                      </p>
                    ) : (
                      <div className="space-y-2 rounded-xl border border-white/10 bg-black/45 p-3.5 text-center">
                        <p className="text-[11px] tracking-wider text-slate-300 uppercase">
                          Unlocks In
                        </p>
                        <div className="grid grid-cols-4 gap-2 font-display text-amber-200">
                          <div>
                            <div className="text-xl">{rem.days}</div>
                            <div className="text-[9px] text-slate-400 uppercase">Days</div>
                          </div>
                          <div>
                            <div className="text-xl">{String(rem.hours).padStart(2, "0")}</div>
                            <div className="text-[9px] text-slate-400 uppercase">Hrs</div>
                          </div>
                          <div>
                            <div className="text-xl">{String(rem.minutes).padStart(2, "0")}</div>
                            <div className="text-[9px] text-slate-400 uppercase">Min</div>
                          </div>
                          <div>
                            <div className="text-xl">{String(rem.seconds).padStart(2, "0")}</div>
                            <div className="text-[9px] text-slate-400 uppercase">Sec</div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Secret message hidden until {new Date(cap.unlockAt).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() =>
              navigateWithWarp(adminView ? "/signature?adminView=1" : "/signature")
            }
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-white uppercase shadow-[0_0_35px_rgba(212,175,55,0.35)] transition hover:bg-amber-400/35"
          >
            <span>Continue to Signature</span>
            <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

export default function TimeCapsulePage() {
  return (
    <Suspense fallback={<PageShell><div /></PageShell>}>
      <TimeCapsulePageInner />
    </Suspense>
  );
}
