"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { FullSiteBundle, MusicTrack } from "@/lib/types";
import { initFirebaseAnalytics } from "@/lib/firebaseClient";
import { primeFireworkAudio } from "@/lib/fireworkAudio";
import { PianoMusicEngine } from "@/lib/pianoAudio";

interface ExperienceContextValue {
  bundle: FullSiteBundle;
  isAdminSession: boolean;
  isPlaying: boolean;
  audioMode: "file" | "ambient";
  currentTrack: MusicTrack | null;
  volume: number;
  warpTrigger: number;
  triggerSpaceWarp: () => void;
  navigateWithWarp: (href: string, delayMs?: number) => void;
  startMusic: () => void;
  ensureMusicStarted: () => void;
  toggleMusic: () => void;
  setVolume: (vol: number) => void;
  refreshBundle: () => Promise<void>;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({
  initialBundle,
  initialIsAdmin = false,
  children,
}: {
  initialBundle: FullSiteBundle;
  initialIsAdmin?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [refreshedBundle, setRefreshedBundle] = useState<FullSiteBundle | null>(null);
  const bundle = refreshedBundle ?? initialBundle;
  const [isPlaying, setIsPlaying] = useState(false);
  const [userVolume, setUserVolume] = useState<number | null>(null);
  const [warpTrigger, setWarpTrigger] = useState(0);
  const navTimeoutRef = useRef<number | null>(null);
  const userPausedRef = useRef<boolean>(false);
  const volume = userVolume ?? bundle.content.music.defaultVolume ?? 0.6;

  const triggerSpaceWarp = useCallback(() => {
    setWarpTrigger((c) => c + 1);
  }, []);

  const navigateWithWarp = useCallback(
    (href: string, delayMs = 160) => {
      if (pathname === href) return;
      const reduced =
        bundle.content.website.animationLevel === "reduced" ||
        (typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

      if (reduced) {
        router.push(href);
        return;
      }

      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
      }
      setWarpTrigger((c) => c + 1);
      navTimeoutRef.current = window.setTimeout(() => {
        navTimeoutRef.current = null;
        router.push(href);
      }, delayMs);
    },
    [bundle.content.website.animationLevel, pathname, router]
  );

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const pianoEngineRef = useRef<PianoMusicEngine | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const volumeRef = useRef<number>(volume);
  const musicEnabledRef = useRef<boolean>(bundle.content.music.enabled);
  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);
  useEffect(() => {
    musicEnabledRef.current = bundle.content.music.enabled;
  }, [bundle.content.music.enabled]);

  // Initialize Firebase Web SDK & Analytics safely on client mount, and prime firework audio on any user gesture
  useEffect(() => {
    void initFirebaseAnalytics();
    const onGesture = () => primeFireworkAudio();
    window.addEventListener("pointerdown", onGesture, { capture: true, passive: true });
    window.addEventListener("keydown", onGesture, { capture: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", onGesture, { capture: true });
      window.removeEventListener("keydown", onGesture, { capture: true });
    };
  }, []);

  // Apply selected theme preset to document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", bundle.content.website.theme);
  }, [bundle.content.website.theme]);

  const currentTrack = useMemo(() => {
    const { tracks, content } = bundle;
    if (tracks.length === 0) return null;
    if (content.music.defaultTrackId) {
      const matched = tracks.find((t) => t.id === content.music.defaultTrackId);
      if (matched) return matched;
    }
    return tracks.find((t) => t.isDefault) ?? tracks[0];
  }, [bundle]);

  const currentTrackRef = useRef<MusicTrack | null>(currentTrack);
  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);

  const stopPiano = useCallback(() => {
    pianoEngineRef.current?.stop();
  }, []);

  const startPiano = useCallback((vol: number) => {
    if (!pianoEngineRef.current) {
      pianoEngineRef.current = new PianoMusicEngine();
    }
    if (!pianoEngineRef.current.isRunning()) {
      pianoEngineRef.current.start(vol);
    }
  }, []);

  // Clean up only on unmount
  useEffect(() => {
    return () => {
      isPlayingRef.current = false;
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
      pianoEngineRef.current?.stop();
    };
  }, []);

  // Sync volume changes
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = volume;
    }
    pianoEngineRef.current?.setVolume(volume);
  }, [volume]);

  // Stop audio hardware if admin disables music globally
  useEffect(() => {
    if (!bundle.content.music.enabled) {
      isPlayingRef.current = false;
      audioElRef.current?.pause();
      stopPiano();
    }
  }, [bundle.content.music.enabled, stopPiano]);

  const effectivePlaying = bundle.content.music.enabled && isPlaying;

  const startMusic = useCallback(() => {
    if (!musicEnabledRef.current || isPlayingRef.current) return;
    isPlayingRef.current = true;
    userPausedRef.current = false;
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    startPiano(volumeRef.current);
    setIsPlaying(true);
  }, [startPiano]);

  const ensureMusicStarted = useCallback(() => {
    if (userPausedRef.current) return;
    startMusic();
  }, [startMusic]);

  const toggleMusic = useCallback(() => {
    if (!bundle.content.music.enabled) return;

    if (effectivePlaying) {
      isPlayingRef.current = false;
      userPausedRef.current = true;
      audioElRef.current?.pause();
      stopPiano();
      setIsPlaying(false);
      return;
    }

    userPausedRef.current = false;
    startMusic();
  }, [bundle.content.music.enabled, effectivePlaying, startMusic, stopPiano]);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.min(1, Math.max(0, vol));
    setUserVolume(clamped);
  }, []);

  const refreshBundle = useCallback(async () => {
    try {
      const res = await fetch("/api/site", { cache: "no-store" });
      if (res.ok) {
        const next = (await res.json()) as FullSiteBundle;
        setRefreshedBundle(next);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  const prevPathnameRef = useRef<string>(pathname);
  useEffect(() => {
    const prev = prevPathnameRef.current;
    if (prev === pathname) return;
    prevPathnameRef.current = pathname;
    if (!prev.startsWith("/admin") || pathname.startsWith("/admin")) return;

    let cancelled = false;
    fetch("/api/site", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<FullSiteBundle>) : null))
      .then((next) => {
        if (!cancelled && next) {
          setRefreshedBundle(next);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const onFocus = () => {
      if (!pathname.startsWith("/admin")) {
        void refreshBundle();
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [pathname, refreshBundle]);

  const value: ExperienceContextValue = {
    bundle,
    isAdminSession: initialIsAdmin,
    isPlaying: effectivePlaying,
    audioMode: currentTrack ? "file" : "ambient",
    currentTrack,
    volume,
    warpTrigger,
    triggerSpaceWarp,
    navigateWithWarp,
    startMusic,
    ensureMusicStarted,
    toggleMusic,
    setVolume,
    refreshBundle,
  };

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used inside ExperienceProvider");
  }
  return ctx;
}
