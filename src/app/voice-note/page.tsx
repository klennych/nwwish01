"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Lock,
  Mic,
  Pause,
  Play,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { getCountdownBreakdown } from "@/lib/dates";
import { DEFAULT_SITE_CONTENT } from "@/lib/defaults";

interface VoiceNoteItem {
  id: string;
  senderName: string;
  audioUrl: string;
  createdAt: string;
}

function VoiceNotePageInner() {
  const searchParams = useSearchParams();
  const { bundle, isAdminSession, isPlaying, toggleMusic, navigateWithWarp } = useExperience();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const celeb = bundle.content.celebration;
  const promiseCfg = bundle.content.promisePage ?? DEFAULT_SITE_CONTENT.promisePage!;
  const adminView = isAdminSession && searchParams.get("adminView") === "1";

  // Admin-uploaded voice note player
  const adminVoiceRef = useRef<HTMLAudioElement | null>(null);
  const [adminVoicePlaying, setAdminVoicePlaying] = useState(false);

  // Live recorder state
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(null);
  const [senderName, setSenderName] = useState("Kanmani");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notes, setNotes] = useState<VoiceNoteItem[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  useEffect(() => {
    fetch("/api/voice-note", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { notes?: VoiceNoteItem[] } | null) => {
        if (data?.notes) setNotes(data.notes);
      })
      .catch(() => {});

    return () => {
      adminVoiceRef.current?.pause();
    };
  }, []);

  const toggleAdminVoice = () => {
    if (!promiseCfg.voiceNoteUrl) return;
    if (!adminVoiceRef.current) {
      const audio = new Audio(promiseCfg.voiceNoteUrl);
      audio.onended = () => setAdminVoicePlaying(false);
      adminVoiceRef.current = audio;
    }
    if (adminVoicePlaying) {
      adminVoiceRef.current.pause();
      setAdminVoicePlaying(false);
    } else {
      if (isPlaying) toggleMusic();
      void adminVoiceRef.current.play().then(() => setAdminVoicePlaying(true)).catch(() => {});
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setRecordedBlob(null);
    if (recordedPreviewUrl) {
      URL.revokeObjectURL(recordedPreviewUrl);
      setRecordedPreviewUrl(null);
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("Microphone recording is not supported on this browser.");
      return;
    }
    try {
      if (isPlaying) toggleMusic();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setRecordedPreviewUrl(URL.createObjectURL(blob));
      };
      mediaRecorderRef.current = recorder;
      setRecordSeconds(0);
      recorder.start();
      setRecording(true);
    } catch {
      setErrorMsg("Microphone permission was declined. Please allow mic access to record.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  const saveRecordedVoice = async () => {
    if (!recordedBlob) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", recordedBlob, `voice-note-${Date.now()}.webm`);
      fd.append("senderName", senderName.trim() || "Kanmani");
      const res = await fetch("/api/voice-note", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; note?: VoiceNoteItem; error?: string };
      if (!res.ok || !data.note) {
        throw new Error(data.error || "Failed to save voice note.");
      }
      setNotes((prev) => [data.note!, ...prev]);
      setRecordedBlob(null);
      if (recordedPreviewUrl) {
        URL.revokeObjectURL(recordedPreviewUrl);
        setRecordedPreviewUrl(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save recording.");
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
            Voice Notes Unlock at Midnight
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
            <Mic className="h-3.5 w-3.5 text-amber-300" />
            <span>Personal Voice Notes · 2027</span>
          </div>
          <h1 className="mt-4 font-display text-3xl text-white sm:text-5xl">
            Voices Straight From The Heart 🎙️💛
          </h1>
        </div>

        {/* Admin's Pre-Recorded Voice Note */}
        {promiseCfg.voiceNoteUrl && (
          <section className="cinematic-glass flex w-full flex-col items-center rounded-3xl border border-amber-300/45 p-6 text-center sm:p-8">
            <p className="text-xs tracking-[0.24em] text-amber-200 uppercase">
              A Message Recorded For You
            </p>
            <button
              type="button"
              onClick={toggleAdminVoice}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase shadow-[0_0_25px_rgba(246,230,180,0.3)] transition hover:bg-amber-400/35"
            >
              {adminVoicePlaying ? (
                <>
                  <Pause className="h-4 w-4 text-amber-200" />
                  Pause My Voice Note
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-amber-200" />
                  Play My Voice Note
                </>
              )}
            </button>
          </section>
        )}

        {/* Live Voice Recorder */}
        <section className="cinematic-glass w-full space-y-4 rounded-3xl border border-amber-300/35 p-6 text-center sm:p-8">
          <h2 className="font-display text-xl text-white">
            Record a Voice Note Here 🎙️
          </h2>
          <p className="font-poetic text-lg text-slate-200">
            Record your voice — once saved, it stays playable right here and appears in the Admin archive too!
          </p>

          <div className="mx-auto max-w-xs">
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name (e.g. Kanmani)"
              className="w-full rounded-full border border-white/15 bg-black/50 px-4 py-2 text-center text-sm text-white placeholder:text-slate-400 focus:border-amber-300/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {!recording ? (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-rose-300/60 bg-rose-500/25 px-6 py-3 font-display text-xs tracking-[0.2em] text-white uppercase transition hover:bg-rose-500/35"
              >
                <Mic className="h-4 w-4 text-rose-200" />
                Start Recording
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-amber-300/65 bg-amber-500/30 px-6 py-3 font-display text-xs tracking-[0.2em] text-white uppercase animate-pulse"
              >
                <Square className="h-4 w-4 text-amber-100" />
                Stop Recording ({recordSeconds}s)
              </button>
            )}
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-2 text-xs text-rose-200">
              {errorMsg}
            </p>
          )}

          {recordedPreviewUrl && (
            <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-amber-300/35 bg-black/50 p-4">
              <p className="text-xs tracking-wider text-amber-200 uppercase">Preview Recording</p>
              <audio controls src={recordedPreviewUrl} className="w-full" />
              <button
                type="button"
                disabled={saving}
                onClick={saveRecordedVoice}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-emerald-300/55 bg-emerald-500/25 px-6 py-2 text-xs font-medium tracking-wider text-white uppercase hover:bg-emerald-500/35 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Voice Note"}
              </button>
            </div>
          )}
        </section>

        {/* Saved Voice Notes List */}
        {notes.length > 0 && (
          <section className="w-full space-y-3">
            <div className="flex items-center gap-2 text-xs tracking-[0.24em] text-amber-200 uppercase">
              <Volume2 className="h-4 w-4 text-amber-300" />
              <span>Saved Voice Notes ({notes.length})</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="cinematic-glass space-y-2 rounded-2xl border border-white/15 p-4"
                >
                  <div className="flex items-center justify-between text-xs text-amber-200">
                    <span className="font-medium">{n.senderName}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <audio controls src={n.audioUrl} className="w-full" />
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() =>
              navigateWithWarp(adminView ? "/open-when?adminView=1" : "/open-when")
            }
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-amber-300/60 bg-amber-400/25 px-8 py-3.5 font-display text-xs tracking-[0.25em] text-white uppercase shadow-[0_0_35px_rgba(212,175,55,0.35)] transition hover:bg-amber-400/35"
          >
            <span>Continue to Open-When Letters</span>
            <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </PageShell>
  );
}

export default function VoiceNotePage() {
  return (
    <Suspense fallback={<PageShell><div /></PageShell>}>
      <VoiceNotePageInner />
    </Suspense>
  );
}
