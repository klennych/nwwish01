"use client";

import React, { useState } from "react";
import { Music, Star, Trash2, Upload, Volume2 } from "lucide-react";
import type { MusicTrack, SiteContent } from "@/lib/types";
import { MediaDropzone } from "./MediaDropzone";

interface Props {
  tracks: MusicTrack[];
  content: SiteContent;
  onUpdateMusicSettings: (patch: Partial<SiteContent["music"]>) => Promise<void>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminMusicModule({
  tracks,
  content,
  onUpdateMusicSettings,
  onRefresh,
  onNotify,
}: Props) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [makeDefault, setMakeDefault] = useState(true);
  const [uploading, setUploading] = useState(false);

  const handleUploadTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      onNotify("Choose an audio file (.mp3, .wav, .ogg, .m4a).", true);
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "music");
      const up = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await up.json()) as {
        url?: string;
        mimeType?: string;
        fileSize?: number;
        mediaKind?: string;
        error?: string;
      };
      if (!up.ok || !data.url || data.mediaKind !== "audio") {
        throw new Error(data.error || "Please select a valid audio file.");
      }

      const res = await fetch("/api/admin/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
          artist: artist.trim() || "Personal Soundtrack",
          url: data.url,
          mimeType: data.mimeType,
          fileSize: data.fileSize,
          isDefault: makeDefault,
        }),
      });
      if (!res.ok) throw new Error("Failed to save music track");

      setTitle("");
      setArtist("");
      setFile(null);
      await onRefresh();
      onNotify("Background music uploaded.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    const res = await fetch("/api/admin/music", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      await onUpdateMusicSettings({ defaultTrackId: id });
      await onRefresh();
      onNotify("Default soundtrack updated.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/music?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Track deleted.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Global Music Configuration */}
      <div className="grid gap-6 rounded-xl border border-neutral-200 bg-white p-6 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
              Background Music Availability
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Controls whether the music player is enabled for Kanmani (waits for explicit click).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateMusicSettings({ enabled: !content.music.enabled })}
            className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium uppercase tracking-wider ${
              content.music.enabled
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-300 bg-white text-neutral-700"
            }`}
          >
            {content.music.enabled ? "Enabled" : "Disabled"}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-neutral-700" />
            <div>
              <h3 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
                Default Volume
              </h3>
              <p className="text-xs text-neutral-500">
                {Math.round(content.music.defaultVolume * 100)}%
              </p>
            </div>
          </div>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={content.music.defaultVolume}
            onChange={(e) =>
              onUpdateMusicSettings({ defaultVolume: Number(e.target.value) })
            }
            className="w-40 accent-neutral-900 cursor-pointer"
          />
        </div>
      </div>

      {/* Upload New Audio Track */}
      <form
        onSubmit={handleUploadTrack}
        className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6"
      >
        <div className="flex items-center gap-2 text-neutral-900">
          <Upload className="h-4 w-4" />
          <h2 className="font-display text-sm tracking-wider uppercase">
            Upload Soundtrack
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Track title (e.g. Our Song)"
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
          <input
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="Artist / Dedication note"
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <MediaDropzone
          accept="audio/*"
          file={file}
          onFileSelect={setFile}
          label="Drop or Choose Audio Track"
          folderHint="/nwwish/music"
        />

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-neutral-700">
          <input
            type="checkbox"
            checked={makeDefault}
            onChange={(e) => setMakeDefault(e.target.checked)}
            className="accent-neutral-900"
          />
          Set as default background track
        </label>

        <div>
          <button
            type="submit"
            disabled={uploading}
            className="cursor-pointer rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-neutral-800"
          >
            {uploading ? "Uploading Audio..." : "Upload Audio Track"}
          </button>
        </div>
      </form>

      {/* Tracks List */}
      <div className="space-y-3">
        <h3 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          Uploaded Music Library ({tracks.length})
        </h3>
        {tracks.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 bg-white p-6 text-sm text-neutral-600">
            No custom audio file uploaded yet. Until you upload an MP3/WAV, the player uses the built-in Midnight Felt Piano synthesizer.
          </div>
        ) : (
          tracks.map((track) => (
            <div
              key={track.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-800">
                  <Music className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900">{track.title}</p>
                  <p className="text-xs text-neutral-500">{track.artist}</p>
                </div>
              </div>

              <audio src={track.url} controls className="h-9 w-full sm:max-w-xs" />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetDefault(track.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded border px-3 py-1.5 text-xs ${
                    track.isDefault
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900"
                  }`}
                >
                  <Star className="h-3.5 w-3.5" />
                  {track.isDefault ? "Default" : "Set Default"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(track.id)}
                  aria-label={`Delete ${track.title}`}
                  className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-2 text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
