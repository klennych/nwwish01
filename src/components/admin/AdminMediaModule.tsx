"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Pencil,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import type { Album, MemoryItem, SiteContent } from "@/lib/types";
import { MediaDropzone } from "./MediaDropzone";
import { ThemedSelect } from "./ThemedSelect";

interface Props {
  albums: Album[];
  memories: MemoryItem[];
  content: SiteContent;
  onToggleSamples: (show: boolean) => Promise<void>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminMediaModule({
  albums,
  memories,
  content,
  onToggleSamples,
  onRefresh,
  onNotify,
}: Props) {
  // New album state
  const [albumName, setAlbumName] = useState("");
  const [albumDesc, setAlbumDesc] = useState("");
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  // Upload memory state
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [date, setDate] = useState("2026-12-31");
  const [albumId, setAlbumId] = useState<string>(albums[0]?.id ?? "");
  const [uploading, setUploading] = useState(false);
  const [justUploaded, setJustUploaded] = useState(false);

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editAlbumId, setEditAlbumId] = useState<string>("");
  const [savingEdit, setSavingEdit] = useState(false);

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!albumName.trim()) return;
    setCreatingAlbum(true);
    try {
      const res = await fetch("/api/admin/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: albumName, description: albumDesc }),
      });
      if (!res.ok) throw new Error("Album creation failed");
      setAlbumName("");
      setAlbumDesc("");
      await onRefresh();
      onNotify("Album created.");
    } catch {
      onNotify("Failed to create album.", true);
    } finally {
      setCreatingAlbum(false);
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    const res = await fetch(`/api/admin/albums?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Album deleted.");
    } else {
      onNotify("Failed to delete album.", true);
    }
  };

  const handleUploadMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      onNotify("Please choose an image or video file first.", true);
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "media");
      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = (await uploadRes.json()) as {
        ok?: boolean;
        url?: string;
        mimeType?: string;
        fileSize?: number;
        mediaKind?: "image" | "video" | "audio";
        error?: string;
      };

      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || "Upload failed");
      }
      if (uploadData.mediaKind !== "image" && uploadData.mediaKind !== "video") {
        throw new Error("Please upload an image or video file here.");
      }

      const memRes = await fetch("/api/admin/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          albumId: albumId || null,
          title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
          caption,
          date,
          mediaType: uploadData.mediaKind,
          mediaUrl: uploadData.url,
          mimeType: uploadData.mimeType,
          fileSize: uploadData.fileSize,
        }),
      });
      if (!memRes.ok) throw new Error("Failed to save memory record");

      setFile(null);
      setTitle("");
      setCaption("");
      setJustUploaded(true);
      await onRefresh();
      onNotify("Memory uploaded and published to gallery.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Upload failed.", true);
    } finally {
      setUploading(false);
    }
  };

  const startEdit = (item: MemoryItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCaption(item.caption);
    setEditDate(item.date);
    setEditAlbumId(item.albumId ?? "");
  };

  const handleSaveEdit = async (id: string) => {
    setSavingEdit(true);
    try {
      const res = await fetch("/api/admin/memories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          title: editTitle,
          caption: editCaption,
          date: editDate,
          albumId: editAlbumId || null,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setEditingId(null);
      await onRefresh();
      onNotify("Memory updated.");
    } catch {
      onNotify("Failed to update memory.", true);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleReplaceFile = async (item: MemoryItem, replacementFile: File) => {
    try {
      const formData = new FormData();
      formData.append("file", replacementFile);
      formData.append("folder", "media");
      const up = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = (await up.json()) as {
        url?: string;
        mimeType?: string;
        fileSize?: number;
        mediaKind?: "image" | "video" | "audio";
        error?: string;
      };
      if (!up.ok || !data.url || (data.mediaKind !== "image" && data.mediaKind !== "video")) {
        throw new Error(data.error || "Invalid replacement file");
      }
      const patchRes = await fetch("/api/admin/memories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          mediaUrl: data.url,
          mediaType: data.mediaKind,
          mimeType: data.mimeType,
          fileSize: data.fileSize,
        }),
      });
      if (!patchRes.ok) throw new Error("Replace failed");
      await onRefresh();
      onNotify("Media file replaced.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to replace file.", true);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const nextIndex = index + dir;
    if (nextIndex < 0 || nextIndex >= memories.length) return;
    const copy = [...memories];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, moved);
    const res = await fetch("/api/admin/memories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((m) => m.id) }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Gallery order updated.");
    }
  };

  const handleDeleteMemory = async (id: string) => {
    const res = await fetch(`/api/admin/memories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Memory deleted.");
    } else {
      onNotify("Failed to delete memory.", true);
    }
  };

  const handleToggleHidden = async (item: MemoryItem) => {
    const res = await fetch("/api/admin/memories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, isHidden: !item.isHidden }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify(item.isHidden ? "Memory is now visible in gallery." : "Memory hidden from public gallery.");
    } else {
      onNotify("Failed to update visibility.", true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sample Placeholders Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5">
        <div>
          <h3 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
            Sample Placeholders Mode
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            Shown on /memories only while no real photos or videos have been uploaded yet.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleSamples(!content.memoriesPage.showSamplePlaceholders)}
          className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-medium tracking-wider uppercase transition ${
            content.memoriesPage.showSamplePlaceholders
              ? "border-neutral-900 bg-neutral-900 text-white"
              : "border-neutral-300 bg-white text-neutral-700"
          }`}
        >
          {content.memoriesPage.showSamplePlaceholders ? "Enabled" : "Hidden"}
        </button>
      </div>

      {/* Upload Photo or Video + Create Album */}
      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleUploadMemory}
          className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6 lg:col-span-2"
        >
          <div className="flex items-center gap-2 text-neutral-900">
            <Upload className="h-4 w-4" />
            <h2 className="font-display text-sm tracking-wider uppercase">
              Upload Photo or Video
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Evening walk by the lake"
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
                Memory Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

            <div>
              <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
                Album
              </label>
              <ThemedSelect
                className="mt-1.5"
                ariaLabel="Album"
                value={albumId}
                onChange={setAlbumId}
                options={[
                  { value: "", label: "No Album" },
                  ...albums.map((a) => ({ value: a.id, label: a.name })),
                ]}
              />
            </div>

          <MediaDropzone
            accept="image/*,video/*"
            file={file}
            onFileSelect={(nextFile) => {
              setFile(nextFile);
              if (nextFile) setJustUploaded(false);
            }}
            label={justUploaded ? "Upload New Image / Video" : "Drop or Choose Image / Video"}
            emptyPrompt={
              justUploaded
                ? "Uploaded! Click or drag & drop to upload a new image or video"
                : undefined
            }
            folderHint="/nwwish/media"
          />

          {justUploaded && !file && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              Uploaded to gallery. Ready to upload a new image or video.
            </p>
          )}

          <div>
            <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
              Caption / Matter
            </label>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write the memory behind this frame..."
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-neutral-800 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload Memory"}
          </button>
        </form>

        {/* Albums Manager */}
        <div className="flex flex-col justify-between space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-neutral-900">
              <FolderPlus className="h-4 w-4" />
              <h2 className="font-display text-sm tracking-wider uppercase">Albums</h2>
            </div>

            <form onSubmit={handleCreateAlbum} className="space-y-2.5">
              <input
                type="text"
                required
                value={albumName}
                onChange={(e) => setAlbumName(e.target.value)}
                placeholder="New album name..."
                className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={albumDesc}
                onChange={(e) => setAlbumDesc(e.target.value)}
                placeholder="Short album description..."
                className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={creatingAlbum}
                className="w-full cursor-pointer rounded-lg border border-neutral-900 bg-neutral-900 px-4 py-2 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-neutral-800"
              >
                {creatingAlbum ? "Creating..." : "Create Album"}
              </button>
            </form>
          </div>

          <div className="space-y-2 pt-2">
            {albums.map((alb) => (
              <div
                key={alb.id}
                className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-neutral-900">{alb.name}</p>
                  <p className="truncate text-[11px] text-neutral-500">{alb.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAlbum(alb.id)}
                  aria-label={`Delete album ${alb.name}`}
                  className="ml-2 cursor-pointer text-neutral-400 transition hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Uploaded Memories List */}
      <div className="space-y-4">
        <h3 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          Uploaded Gallery Items ({memories.length})
        </h3>
        {memories.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
            No personal photos or videos uploaded yet. Upload your first memory above!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {memories.map((item, idx) => {
              const isEditing = editingId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row"
                >
                  <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-lg bg-neutral-100 sm:w-36">
                    {item.mediaType === "video" ? (
                      <video
                        src={item.mediaUrl}
                        controls
                        preload="metadata"
                        className={`h-full w-full object-cover ${item.isHidden ? "opacity-40 grayscale" : ""}`}
                      />
                    ) : (
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        className={`h-full w-full object-cover ${item.isHidden ? "opacity-40 grayscale" : ""}`}
                      />
                    )}
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-neutral-900/80 px-2 py-0.5 text-[10px] text-white uppercase">
                      {item.mediaType === "video" ? (
                        <Film className="h-2.5 w-2.5" />
                      ) : (
                        <ImageIcon className="h-2.5 w-2.5" />
                      )}
                      {item.mediaType}
                    </span>
                    {item.isHidden && (
                      <span className="absolute bottom-2 left-2 rounded bg-amber-600 px-2 py-0.5 text-[10px] font-medium text-white uppercase">
                        Hidden
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded border border-neutral-300 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-900"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="rounded border border-neutral-300 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-900"
                          />
                          <ThemedSelect
                            ariaLabel="Edit memory album"
                            value={editAlbumId}
                            onChange={setEditAlbumId}
                            options={[
                              { value: "", label: "No Album" },
                              ...albums.map((a) => ({ value: a.id, label: a.name })),
                            ]}
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          className="w-full rounded border border-neutral-300 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-900"
                        />
                      </div>
                    ) : (
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500 uppercase tracking-wider">
                          <span className="font-medium text-neutral-800">{item.date}</span>
                          <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] text-neutral-600">
                            Page: /memories{item.mediaType === "image" ? " & /celebration" : ""}
                          </span>
                        </div>
                        <h4 className="mt-1 font-poetic text-xl font-semibold text-neutral-900">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                          {item.caption || "No caption added yet — click Edit to add its matter."}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isEditing ? (
                        <button
                          type="button"
                          disabled={savingEdit}
                          onClick={() => handleSaveEdit(item.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded bg-neutral-900 px-2.5 py-1 text-xs text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Save
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 text-xs text-neutral-700 hover:border-neutral-900"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                      )}

                      <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 text-xs text-neutral-700 hover:border-neutral-900">
                        <RefreshCw className="h-3 w-3" /> Change
                        <input
                          type="file"
                          accept="image/*,video/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleReplaceFile(item, f);
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => handleToggleHidden(item)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-xs transition ${
                          item.isHidden
                            ? "border-amber-300 bg-amber-50 text-amber-800"
                            : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900"
                        }`}
                      >
                        {item.isHidden ? (
                          <>
                            <Eye className="h-3 w-3" /> Show
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Hide
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move up"
                        className="cursor-pointer rounded border border-neutral-300 bg-white p-1 text-neutral-700 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === memories.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move down"
                        className="cursor-pointer rounded border border-neutral-300 bg-white p-1 text-neutral-700 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteMemory(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="ml-auto cursor-pointer rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
