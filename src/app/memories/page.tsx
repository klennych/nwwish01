"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  Grid3X3,
  Images,
  Layers,
  Maximize2,
  Shuffle,
  Sparkles,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { PageShell } from "@/components/PageShell";
import { formatDynamicDate } from "@/lib/dates";
import { getTextStyleClasses } from "@/lib/styleUtils";
import type { MemoryItem } from "@/lib/types";

type ViewMode = "cards3d" | "polaroid" | "timeline";
type GallerySectionMode = "split" | "images" | "videos" | "mix" | "random";

function TiltMemoryCard({
  item,
  albumName,
  onOpen,
  polaroidTilt = 0,
  mode,
}: {
  item: MemoryItem;
  albumName?: string;
  onOpen: () => void;
  polaroidTilt?: number;
  mode: ViewMode;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== "cards3d") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 14,
      ry: (x - 0.5) * 16,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  if (mode === "polaroid") {
    return (
      <motion.article
        layout
        initial={{ opacity: 0, y: 18, rotate: polaroidTilt }}
        animate={{ opacity: 1, y: 0, rotate: polaroidTilt }}
        whileHover={{ y: -8, rotate: 0, scale: 1.02 }}
        transition={{ duration: 0.45 }}
        onClick={onOpen}
        className="group cursor-pointer rounded-2xl border border-amber-200/25 bg-gradient-to-b from-[#f8f4ea] to-[#ebe2ce] p-3.5 pb-6 text-[#181c2b] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <div className="relative aspect-[4/3] min-h-[260px] overflow-hidden rounded-xl bg-[#050814]">
          {item.mediaType === "video" ? (
            <video
              src={item.mediaUrl}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <img
              src={item.mediaUrl}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          )}

          {item.isSample && (
            <span className="absolute left-2.5 top-2.5 rounded-full border border-amber-300/60 bg-[#040714]/85 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-amber-200 uppercase">
              Sample Frame
            </span>
          )}
        </div>

        <div className="mt-4 px-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>{item.date}</span>
            {albumName && <span className="text-amber-800">{albumName}</span>}
          </div>
          <h3 className="mt-1 font-handwritten text-2xl leading-snug text-[#111526]">
            {item.title}
          </h3>
          {item.caption && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-700">
              {item.caption}
            </p>
          )}
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
      onClick={onOpen}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: "transform 180ms ease-out",
      }}
      className="cinematic-glass group relative cursor-pointer overflow-hidden rounded-3xl"
    >
      {/* Dynamic 3D Specular Gold Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(246,230,180,0.22), transparent 55%)`,
        }}
      />

      <div className="relative aspect-[4/3] min-h-[280px] overflow-hidden bg-[#040714]">
        {item.mediaType === "video" ? (
          <video
            src={item.mediaUrl}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <img
            src={item.mediaUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        )}

        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#030612] via-[#030612]/65 to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] tracking-wider text-amber-100 uppercase backdrop-blur-md">
            {item.mediaType === "video" ? (
              <Film className="h-3 w-3 text-amber-300" />
            ) : (
              <Images className="h-3 w-3 text-amber-300" />
            )}
            {item.mediaType}
          </span>
          {item.isSample && (
            <span className="rounded-full border border-amber-300/50 bg-amber-500/20 px-2.5 py-1 text-[10px] tracking-wider text-amber-100 uppercase backdrop-blur-md">
              Sample Placeholder
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label={`Open ${item.title}`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-amber-100 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-wider text-amber-300/85 uppercase">
          <span>{formatDynamicDate(item.date)}</span>
          {albumName && (
            <span className="truncate text-slate-300/80">{albumName}</span>
          )}
        </div>
        <h3 className="mt-1.5 font-poetic text-2xl text-amber-50">
          {item.title}
        </h3>
        {item.caption && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-300/85">
            {item.caption}
          </p>
        )}
      </div>
    </motion.article>
  );
}

export default function MemoriesPage() {
  const { bundle, refreshBundle } = useExperience();
  const pageCfg = bundle.content.memoriesPage;
  const { fontClass, alignClass, glowClass, scaleClass } = getTextStyleClasses(pageCfg.style);

  const [viewMode, setViewMode] = useState<ViewMode>("cards3d");
  const [sectionMode, setSectionMode] = useState<GallerySectionMode>("split");
  const [showAllPhotos, setShowAllPhotos] = useState<boolean>(false);
  const [showAllVideos, setShowAllVideos] = useState<boolean>(false);
  const [showAllMixed, setShowAllMixed] = useState<boolean>(false);
  const [randomOrderIds, setRandomOrderIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);

  // Direct website inline upload panel state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploadDate, setUploadDate] = useState("2026-12-31");
  const [uploadAlbumId, setUploadAlbumId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleDirectUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setUploadError("Please choose an image or video file first.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", uploadFile);
      fd.append("title", uploadTitle.trim());
      fd.append("caption", uploadCaption.trim());
      fd.append("date", uploadDate);
      fd.append("albumId", uploadAlbumId);
      const res = await fetch("/api/memories/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Upload failed");
      }
      setUploadFile(null);
      setUploadTitle("");
      setUploadCaption("");
      setUploadOpen(false);
      await refreshBundle();
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    fetch("/api/site", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((next) => {
        if (next) void refreshBundle();
      })
      .catch(() => {});
  }, [refreshBundle]);

  const albumMap = useMemo(() => {
    const map = new Map<string, string>();
    bundle.albums.forEach((a) => map.set(a.id, a.name));
    return map;
  }, [bundle.albums]);

  const filteredMemories = useMemo(() => {
    if (viewMode === "timeline") {
      return [...bundle.memories].sort((a, b) => a.date.localeCompare(b.date));
    }
    return bundle.memories;
  }, [bundle.memories, viewMode]);

  const photoItems = useMemo(
    () => filteredMemories.filter((m) => m.mediaType === "image"),
    [filteredMemories]
  );

  const videoItems = useMemo(
    () => filteredMemories.filter((m) => m.mediaType === "video"),
    [filteredMemories]
  );

  // Interleave images & videos evenly in Mix mode
  const mixedItems = useMemo(() => {
    const out: MemoryItem[] = [];
    const maxLen = Math.max(photoItems.length, videoItems.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (photoItems[i]) out.push(photoItems[i]);
      if (videoItems[i]) out.push(videoItems[i]);
    }
    return out;
  }, [photoItems, videoItems]);

  const randomItems = useMemo(() => {
    if (randomOrderIds.length === 0) return filteredMemories;
    const rank = new Map<string, number>();
    randomOrderIds.forEach((id, i) => rank.set(id, i));
    return [...filteredMemories].sort(
      (a, b) => (rank.get(a.id) ?? 9999) - (rank.get(b.id) ?? 9999)
    );
  }, [filteredMemories, randomOrderIds]);

  const visiblePhotos = showAllPhotos ? photoItems : photoItems.slice(0, 4);
  const visibleVideos = showAllVideos ? videoItems : videoItems.slice(0, 4);
  const visibleMixed = showAllMixed ? mixedItems : mixedItems.slice(0, 8);
  const visibleRandom = showAllMixed ? randomItems : randomItems.slice(0, 8);

  const displayedSequence = useMemo(() => {
    if (viewMode === "timeline") return filteredMemories;
    if (sectionMode === "images") return visiblePhotos;
    if (sectionMode === "videos") return visibleVideos;
    if (sectionMode === "mix") return visibleMixed;
    if (sectionMode === "random") return visibleRandom;
    return [...visiblePhotos, ...visibleVideos];
  }, [filteredMemories, sectionMode, viewMode, visibleMixed, visiblePhotos, visibleRandom, visibleVideos]);

  const triggerRandomShuffle = () => {
    const ids = filteredMemories.map((m) => m.id);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setRandomOrderIds(ids);
    setSectionMode("random");
    setShowAllMixed(false);
  };

  const activeIndex = useMemo(() => {
    if (!activeId) return null;
    const idx = displayedSequence.findIndex((m) => m.id === activeId);
    return idx === -1 ? null : idx;
  }, [activeId, displayedSequence]);

  const activeItem =
    activeIndex !== null && displayedSequence[activeIndex]
      ? displayedSequence[activeIndex]
      : null;

  const goPrev = useCallback(() => {
    if (activeIndex === null || displayedSequence.length === 0) return;
    setZoomed(false);
    const prevIdx = (activeIndex - 1 + displayedSequence.length) % displayedSequence.length;
    setActiveId(displayedSequence[prevIdx].id);
  }, [activeIndex, displayedSequence]);

  const goNext = useCallback(() => {
    if (activeIndex === null || displayedSequence.length === 0) return;
    setZoomed(false);
    const nextIdx = (activeIndex + 1) % displayedSequence.length;
    setActiveId(displayedSequence[nextIdx].id);
  }, [activeIndex, displayedSequence]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveId(null);
        setZoomed(false);
      } else if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, goNext, goPrev]);

  const hasOnlySamples =
    bundle.memories.length > 0 && bundle.memories.every((m) => m.isSample);

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl space-y-10">
        {/* Header */}
        <section className={`mx-auto max-w-4xl pt-6 ${alignClass}`}>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-white/[0.03] px-4 py-1.5 text-[11px] tracking-[0.28em] text-amber-200/80 uppercase">
            <Images className="h-3.5 w-3.5 text-amber-300" />
            <span>{pageCfg.subtitle}</span>
          </div>

          <h1
            className={`${fontClass} ${scaleClass} ${glowClass} text-white font-medium tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]`}
          >
            {pageCfg.title}
          </h1>

          {hasOnlySamples && (
            <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-amber-300/25 bg-amber-500/10 px-5 py-3 text-xs text-amber-100/90">
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>
                Showing elegant sample placeholders until you upload your real photos and videos.
              </span>
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/20 px-3.5 py-1.5 font-medium text-amber-100 transition hover:bg-amber-400/30"
              >
                <Upload className="h-3 w-3" />
                Upload Photo / Video
              </button>
            </div>
          )}
        </section>

        {/* Controls: Images / Videos / Random + View Mode Switcher */}
        <section className="cinematic-glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSectionMode("images");
                if (viewMode === "timeline") setViewMode("cards3d");
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs transition ${
                sectionMode === "images" && viewMode !== "timeline"
                  ? "border-amber-300/70 bg-amber-400/20 text-amber-100"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-300/35"
              }`}
            >
              <Images className="h-3.5 w-3.5" />
              Images ({photoItems.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSectionMode("videos");
                if (viewMode === "timeline") setViewMode("cards3d");
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs transition ${
                sectionMode === "videos" && viewMode !== "timeline"
                  ? "border-amber-300/70 bg-amber-400/20 text-amber-100"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-300/35"
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Videos ({videoItems.length})
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewMode === "timeline") setViewMode("cards3d");
                triggerRandomShuffle();
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs transition ${
                sectionMode === "random" && viewMode !== "timeline"
                  ? "border-amber-300/70 bg-amber-400/20 text-amber-100"
                  : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-300/35"
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              Random ({filteredMemories.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setUploadOpen((v) => !v)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/55 bg-amber-400/20 px-4 py-1.5 text-xs font-medium text-amber-100 transition hover:bg-amber-400/30"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploadOpen ? "Close Upload" : "Upload Photo / Video"}
            </button>

            {/* 4+4 & Mix Switchers */}
            {viewMode !== "timeline" && (
              <div className="flex flex-wrap items-center gap-1 rounded-2xl sm:rounded-full border border-amber-300/25 bg-black/35 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setSectionMode("split");
                    setShowAllMixed(false);
                  }}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition ${
                    sectionMode === "split"
                      ? "bg-amber-400/25 text-amber-100"
                      : "text-slate-300 hover:text-amber-100"
                  }`}
                >
                  4+4 Sections
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSectionMode("mix");
                    setShowAllMixed(false);
                  }}
                  className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition ${
                    sectionMode === "mix"
                      ? "bg-amber-400/25 text-amber-100"
                      : "text-slate-300 hover:text-amber-100"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  Mix
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl sm:rounded-full border border-white/10 bg-black/30 p-1">
            <button
              type="button"
              onClick={() => setViewMode("cards3d")}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition ${
                viewMode === "cards3d"
                  ? "bg-amber-400/25 text-amber-100"
                  : "text-slate-300 hover:text-amber-100"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              3D Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode("polaroid")}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition ${
                viewMode === "polaroid"
                  ? "bg-amber-400/25 text-amber-100"
                  : "text-slate-300 hover:text-amber-100"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              Polaroids
            </button>
            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition ${
                viewMode === "timeline"
                  ? "bg-amber-400/25 text-amber-100"
                  : "text-slate-300 hover:text-amber-100"
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              2026 Timeline
            </button>
            </div>
          </div>
        </section>

        {/* Inline Direct Website Upload Panel (no popup modal) */}
        <AnimatePresence>
          {uploadOpen && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              onSubmit={handleDirectUpload}
              className="cinematic-glass space-y-4 rounded-3xl border border-amber-300/40 p-6 text-left"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base tracking-wider text-amber-100 uppercase">
                  Upload Photo or Video
                </h2>
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  aria-label="Close upload form"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:border-amber-300/50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                  Choose Image or Video
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-amber-400/25 file:px-3 file:py-1 file:text-xs file:font-medium file:text-amber-100"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                    Title
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Evening smile..."
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white focus:border-amber-300/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                    Date
                  </label>
                  <input
                    type="date"
                    value={uploadDate}
                    onChange={(e) => setUploadDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white focus:border-amber-300/60 focus:outline-none"
                  />
                </div>
              </div>

              {bundle.albums.length > 0 && (
                <div>
                  <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                    Album
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setUploadAlbumId("")}
                      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition ${
                        uploadAlbumId === ""
                          ? "border-amber-300/70 bg-amber-400/25 text-amber-100"
                          : "border-white/15 bg-white/5 text-slate-300 hover:border-amber-300/40"
                      }`}
                    >
                      No Album
                    </button>
                    {bundle.albums.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setUploadAlbumId(a.id)}
                        className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs transition ${
                          uploadAlbumId === a.id
                            ? "border-amber-300/70 bg-amber-400/25 text-amber-100"
                            : "border-white/15 bg-white/5 text-slate-300 hover:border-amber-300/40"
                        }`}
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium tracking-wider text-amber-200 uppercase">
                  Caption / Story
                </label>
                <textarea
                  rows={2}
                  value={uploadCaption}
                  onChange={(e) => setUploadCaption(e.target.value)}
                  placeholder="Write the memory behind this moment..."
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white focus:border-amber-300/60 focus:outline-none"
                />
              </div>

              {uploadError && (
                <p className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                  {uploadError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-5 py-2 text-xs text-slate-200 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/60 bg-amber-400/25 px-6 py-2 text-xs font-medium tracking-wider text-white uppercase hover:bg-amber-400/35 disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload to Gallery"}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Gallery Display */}
        {filteredMemories.length === 0 ? (
          <div className="cinematic-glass rounded-3xl p-12 text-center">
            <Images className="mx-auto h-10 w-10 text-amber-300/60" />
            <h2 className="mt-4 font-display text-xl text-amber-100">
              No memories in this album yet
            </h2>
            <p className="mt-2 text-sm text-slate-300/80">
              Add photos or videos to this album from the protected Admin Media Studio.
            </p>
            <Link
              href="/admin"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-300/45 bg-amber-400/15 px-5 py-2.5 text-xs tracking-wider text-amber-100 uppercase transition hover:bg-amber-400/25"
            >
              <Upload className="h-3.5 w-3.5" />
              Open Admin Studio
            </Link>
          </div>
        ) : viewMode === "timeline" ? (
          <section className="relative space-y-6 border-l border-amber-300/30 pl-6 sm:pl-9">
            {filteredMemories.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => setActiveId(item.id)}
                className="cinematic-glass group relative grid cursor-pointer gap-6 rounded-3xl p-6 md:grid-cols-2 md:items-center"
              >
                <span className="absolute -left-[31px] top-8 h-3.5 w-3.5 rounded-full border-2 border-[#030612] bg-amber-300 shadow-[0_0_14px_rgba(246,230,180,0.8)] sm:-left-[43px]" />

                <div className="relative aspect-[16/10] min-h-[260px] overflow-hidden rounded-2xl bg-black/40">
                  {item.mediaType === "video" ? (
                    <video
                      src={item.mediaUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs tracking-wider text-amber-300/90 uppercase">
                    <span>{formatDynamicDate(item.date)}</span>
                    {item.albumId && albumMap.get(item.albumId) && (
                      <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px]">
                        {albumMap.get(item.albumId)}
                      </span>
                    )}
                    {item.isSample && (
                      <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] text-slate-200">
                        Sample Placeholder
                      </span>
                    )}
                  </div>
                  <h3 className="font-poetic text-2xl text-amber-50 sm:text-3xl">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
                    {item.caption}
                  </p>
                  <span className="inline-flex items-center gap-1.5 pt-2 text-xs tracking-wider text-amber-200 uppercase">
                    <Maximize2 className="h-3.5 w-3.5" />
                    Open Full View
                  </span>
                </div>
              </motion.div>
            ))}
          </section>
        ) : sectionMode === "images" ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Images className="h-5 w-5 text-amber-300" />
                <h2 className="font-display text-xl tracking-wider text-white uppercase sm:text-2xl">
                  Photos ({photoItems.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSectionMode("split")}
                className="cursor-pointer rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs text-slate-200 hover:border-amber-300/45"
              >
                Show Photos & Videos
              </button>
            </div>

            {photoItems.length === 0 ? (
              <div className="cinematic-glass rounded-2xl p-8 text-center text-sm text-slate-300">
                No photos uploaded yet.
              </div>
            ) : (
              <>
                <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2">
                  {visiblePhotos.map((item, idx) => {
                    const tilts = [-2.2, 1.8, -1.4, 2.4];
                    return (
                      <TiltMemoryCard
                        key={item.id}
                        item={item}
                        albumName={item.albumId ? albumMap.get(item.albumId) : undefined}
                        mode={viewMode}
                        polaroidTilt={tilts[idx % tilts.length]}
                        onOpen={() => {
                          setZoomed(false);
                          setActiveId(item.id);
                        }}
                      />
                    );
                  })}
                </div>
                {photoItems.length > 4 && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAllPhotos((s) => !s)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/15 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase transition hover:bg-amber-400/25"
                    >
                      {showAllPhotos ? (
                        <>
                          <ChevronUp className="h-4 w-4 text-amber-300" />
                          Show Less Photos
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4 text-amber-300" />
                          See More Photos (+{photoItems.length - 4})
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        ) : sectionMode === "videos" ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Film className="h-5 w-5 text-amber-300" />
                <h2 className="font-display text-xl tracking-wider text-white uppercase sm:text-2xl">
                  Videos ({videoItems.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSectionMode("split")}
                className="cursor-pointer rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs text-slate-200 hover:border-amber-300/45"
              >
                Show Photos & Videos
              </button>
            </div>

            {videoItems.length === 0 ? (
              <div className="cinematic-glass rounded-2xl p-8 text-center text-sm text-slate-300">
                No videos added yet — upload videos in Admin Media Studio and they will appear here.
              </div>
            ) : (
              <>
                <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2">
                  {visibleVideos.map((item, idx) => {
                    const tilts = [-1.8, 2.1, -1.5, 1.9];
                    return (
                      <TiltMemoryCard
                        key={item.id}
                        item={item}
                        albumName={item.albumId ? albumMap.get(item.albumId) : undefined}
                        mode={viewMode}
                        polaroidTilt={tilts[idx % tilts.length]}
                        onOpen={() => {
                          setZoomed(false);
                          setActiveId(item.id);
                        }}
                      />
                    );
                  })}
                </div>
                {videoItems.length > 4 && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAllVideos((s) => !s)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/15 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase transition hover:bg-amber-400/25"
                    >
                      {showAllVideos ? (
                        <>
                          <ChevronUp className="h-4 w-4 text-amber-300" />
                          Show Less Videos
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4 text-amber-300" />
                          See More Videos (+{videoItems.length - 4})
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        ) : sectionMode === "split" ? (
          <div className="space-y-14">
            {/* Section 1: Photos (4 by default + See More if > 4) */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Images className="h-5 w-5 text-amber-300" />
                  <h2 className="font-display text-xl tracking-wider text-white uppercase sm:text-2xl">
                    Photos ({photoItems.length})
                  </h2>
                </div>
                {photoItems.length > 4 && (
                  <span className="text-xs text-amber-200/80">
                    Showing {visiblePhotos.length} of {photoItems.length}
                  </span>
                )}
              </div>

              {photoItems.length === 0 ? (
                <div className="cinematic-glass rounded-2xl p-8 text-center text-sm text-slate-300">
                  No photos uploaded in this album yet.
                </div>
              ) : (
                <>
                  <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2">
                    {visiblePhotos.map((item, idx) => {
                      const tilts = [-2.2, 1.8, -1.4, 2.4];
                      return (
                        <TiltMemoryCard
                          key={item.id}
                          item={item}
                          albumName={item.albumId ? albumMap.get(item.albumId) : undefined}
                          mode={viewMode}
                          polaroidTilt={tilts[idx % tilts.length]}
                          onOpen={() => {
                            setZoomed(false);
                            setActiveId(item.id);
                          }}
                        />
                      );
                    })}
                  </div>

                  {photoItems.length > 4 && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAllPhotos((s) => !s)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/15 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase transition hover:bg-amber-400/25"
                      >
                        {showAllPhotos ? (
                          <>
                            <ChevronUp className="h-4 w-4 text-amber-300" />
                            Show Less Photos
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4 text-amber-300" />
                            See More Photos (+{photoItems.length - 4})
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Section 2: Videos (4 by default + See More if > 4) */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Film className="h-5 w-5 text-amber-300" />
                  <h2 className="font-display text-xl tracking-wider text-white uppercase sm:text-2xl">
                    Videos ({videoItems.length})
                  </h2>
                </div>
                {videoItems.length > 4 && (
                  <span className="text-xs text-amber-200/80">
                    Showing {visibleVideos.length} of {videoItems.length}
                  </span>
                )}
              </div>

              {videoItems.length === 0 ? (
                <div className="cinematic-glass rounded-2xl p-8 text-center text-sm text-slate-300">
                  No videos added yet — upload videos in Admin Media Studio and they will appear here.
                </div>
              ) : (
                <>
                  <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2">
                    {visibleVideos.map((item, idx) => {
                      const tilts = [-1.8, 2.1, -1.5, 1.9];
                      return (
                        <TiltMemoryCard
                          key={item.id}
                          item={item}
                          albumName={item.albumId ? albumMap.get(item.albumId) : undefined}
                          mode={viewMode}
                          polaroidTilt={tilts[idx % tilts.length]}
                          onOpen={() => {
                            setZoomed(false);
                            setActiveId(item.id);
                          }}
                        />
                      );
                    })}
                  </div>

                  {videoItems.length > 4 && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAllVideos((s) => !s)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/15 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase transition hover:bg-amber-400/25"
                      >
                        {showAllVideos ? (
                          <>
                            <ChevronUp className="h-4 w-4 text-amber-300" />
                            Show Less Videos
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4 text-amber-300" />
                            See More Videos (+{videoItems.length - 4})
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Bottom Quick Switchers: Mix & Random */}
            <section className="cinematic-glass flex flex-wrap items-center justify-center gap-3 rounded-2xl p-5">
              <span className="text-xs tracking-[0.22em] text-amber-200/85 uppercase">
                Want a Different View?
              </span>
              <button
                type="button"
                onClick={() => {
                  setSectionMode("mix");
                  setShowAllMixed(false);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/20 px-5 py-2.5 text-xs tracking-wider text-white uppercase transition hover:bg-amber-400/30"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Mix Photos & Videos
              </button>
              <button
                type="button"
                onClick={triggerRandomShuffle}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-white/10 px-5 py-2.5 text-xs tracking-wider text-amber-100 uppercase transition hover:bg-amber-400/20"
              >
                <Shuffle className="h-3.5 w-3.5 text-amber-300" />
                Random Shuffle
              </button>
            </section>
          </div>
        ) : (
          <section className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {sectionMode === "random" ? (
                  <Shuffle className="h-5 w-5 text-amber-300" />
                ) : (
                  <Sparkles className="h-5 w-5 text-amber-300" />
                )}
                <h2 className="font-display text-xl tracking-wider text-white uppercase sm:text-2xl">
                  {sectionMode === "random"
                    ? "Random Shuffled Mix"
                    : "Mixed Photos & Videos"}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {sectionMode === "random" && (
                  <button
                    type="button"
                    onClick={triggerRandomShuffle}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/15 px-4 py-1.5 text-xs text-amber-100 hover:bg-amber-400/25"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Shuffle Again
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSectionMode("split")}
                  className="cursor-pointer rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs text-slate-200 hover:border-amber-300/45"
                >
                  Back to 4 Photos & 4 Videos
                </button>
              </div>
            </div>

            <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2">
              {(sectionMode === "mix" ? visibleMixed : visibleRandom).map((item, idx) => {
                const tilts = [-2.2, 1.8, -1.4, 2.4, -1.8, 1.5];
                return (
                  <TiltMemoryCard
                    key={item.id}
                    item={item}
                    albumName={item.albumId ? albumMap.get(item.albumId) : undefined}
                    mode={viewMode}
                    polaroidTilt={tilts[idx % tilts.length]}
                    onOpen={() => {
                      setZoomed(false);
                      setActiveId(item.id);
                    }}
                  />
                );
              })}
            </div>

            {(sectionMode === "mix" ? mixedItems.length : randomItems.length) > 8 && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAllMixed((s) => !s)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-300/50 bg-amber-400/15 px-7 py-3 font-display text-xs tracking-[0.22em] text-white uppercase transition hover:bg-amber-400/25"
                >
                  {showAllMixed ? (
                    <>
                      <ChevronUp className="h-4 w-4 text-amber-300" />
                      Show Less
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-4 w-4 text-amber-300" />
                      See More (+
                      {(sectionMode === "mix" ? mixedItems.length : randomItems.length) - 8})
                    </>
                  )}
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Cinematic Full-Screen Photo & Video Viewer */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#02030a]/95 backdrop-blur-xl"
          >
            {/* Top Lightbox Controls */}
            <div className="flex items-center justify-between px-4 py-4 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs tracking-wider text-amber-200 uppercase">
                  {(activeIndex ?? 0) + 1} / {displayedSequence.length}
                </span>
                <span className="text-xs text-slate-300">
                  {formatDynamicDate(activeItem.date)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {activeItem.mediaType === "image" && (
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    aria-label={zoomed ? "Zoom out" : "Zoom in"}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-100 transition hover:border-amber-300/50"
                  >
                    {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveId(null);
                    setZoomed(false);
                  }}
                  aria-label="Close viewer"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-amber-100 transition hover:border-amber-300/50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Media Stage */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 sm:px-16">
              {displayedSequence.length > 1 && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous memory"
                  className="absolute left-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-amber-100 transition hover:border-amber-300/60 sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}

              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28 }}
                className="flex max-h-[82vh] max-w-6xl w-full items-center justify-center overflow-auto"
              >
                {activeItem.mediaType === "video" ? (
                  <video
                    src={activeItem.mediaUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="max-h-[78vh] w-auto max-w-full rounded-2xl border border-amber-200/20 shadow-2xl"
                  />
                ) : (
                  <img
                    src={activeItem.mediaUrl}
                    alt={activeItem.title}
                    onClick={() => setZoomed((z) => !z)}
                    className={`max-h-[78vh] w-auto max-w-full cursor-zoom-in rounded-2xl border border-amber-200/20 object-contain shadow-2xl transition-transform duration-300 ${
                      zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
                    }`}
                  />
                )}
              </motion.div>

              {displayedSequence.length > 1 && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next memory"
                  className="absolute right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/60 text-amber-100 transition hover:border-amber-300/60 sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Caption Footer */}
            <div className="border-t border-white/10 bg-black/40 px-6 py-5 text-center">
              <h3 className="font-poetic text-2xl text-amber-100">
                {activeItem.title}
              </h3>
              {activeItem.caption && (
                <p className="mx-auto mt-1.5 max-w-2xl text-sm text-slate-300">
                  {activeItem.caption}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
