"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  CalendarPlus,
  Check,
  Pencil,
  Trash2,
} from "lucide-react";
import { buildYearCalendar, formatDynamicDate } from "@/lib/dates";
import type { TimelineMilestone } from "@/lib/types";
import { MediaDropzone } from "./MediaDropzone";
import { ThemedSelect } from "./ThemedSelect";

interface Props {
  milestones: TimelineMilestone[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminTimelineModule({ milestones, onRefresh, onNotify }: Props) {
  const yearMonths = useMemo(() => buildYearCalendar(2026), []);
  const [calMonth, setCalMonth] = useState<number>(11);
  const [date, setDate] = useState("2026-12-31");
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [highlightType, setHighlightType] = useState<"standard" | "last-sunday" | "final-day">(
    "standard"
  );
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editTag, setEditTag] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editHighlight, setEditHighlight] = useState<"standard" | "last-sunday" | "final-day">(
    "standard"
  );

  const uploadOptionalMedia = async (file: File | null) => {
    if (!file) return { mediaUrl: null, mediaType: null };
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "timeline");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as {
      url?: string;
      mediaKind?: "image" | "video" | "audio";
      error?: string;
    };
    if (!res.ok || !data.url || (data.mediaKind !== "image" && data.mediaKind !== "video")) {
      throw new Error(data.error || "Invalid milestone media file");
    }
    return { mediaUrl: data.url, mediaType: data.mediaKind };
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    setSaving(true);
    try {
      const uploaded = await uploadOptionalMedia(mediaFile);
      const res = await fetch("/api/admin/milestones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          title,
          tag,
          description,
          highlightType,
          mediaUrl: uploaded.mediaUrl,
          mediaType: uploaded.mediaType,
        }),
      });
      if (!res.ok) throw new Error("Failed to add milestone");
      setTitle("");
      setTag("");
      setDescription("");
      setMediaFile(null);
      await onRefresh();
      onNotify("2026 milestone added.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to add milestone.", true);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (ms: TimelineMilestone) => {
    setEditingId(ms.id);
    setEditDate(ms.date);
    setEditTitle(ms.title);
    setEditTag(ms.tag);
    setEditDesc(ms.description);
    setEditHighlight(ms.highlightType);
  };

  const handleSaveEdit = async (id: string) => {
    const res = await fetch("/api/admin/milestones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        date: editDate,
        title: editTitle,
        tag: editTag,
        description: editDesc,
        highlightType: editHighlight,
      }),
    });
    if (res.ok) {
      setEditingId(null);
      await onRefresh();
      onNotify("Milestone updated.");
    } else {
      onNotify("Failed to update milestone.", true);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const nextIndex = index + dir;
    if (nextIndex < 0 || nextIndex >= milestones.length) return;
    const copy = [...milestones];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, moved);
    const res = await fetch("/api/admin/milestones", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: copy.map((m) => m.id) }),
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Timeline order updated.");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/milestones?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await onRefresh();
      onNotify("Milestone deleted.");
    } else {
      onNotify("Failed to delete milestone.", true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Interactive 2026 Calendar Picker in Admin */}
      <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-neutral-900">
            <Bookmark className="h-4 w-4 text-amber-600" />
            <h2 className="font-display text-sm tracking-wider uppercase">
              Click Any 2026 Date to Mark Important & Write Matter
            </h2>
          </div>
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
            Selected: {formatDynamicDate(date)}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-12">
          {yearMonths.map((m) => (
            <button
              key={m.monthIndex}
              type="button"
              onClick={() => setCalMonth(m.monthIndex)}
              className={`cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-medium uppercase transition ${
                calMonth === m.monthIndex
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {m.shortName}
            </button>
          ))}
        </div>

        {(() => {
          const activeCal = yearMonths[calMonth];
          return (
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd) => (
                  <div key={wd} className="py-1">
                    {wd}
                  </div>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1.5">
                {Array.from({ length: activeCal.firstWeekday }).map((_, i) => (
                  <div key={`e-${i}`} className="h-10" />
                ))}
                {activeCal.days.map((cell) => {
                  const isMarked = milestones.some((ms) => ms.date === cell.dateStr);
                  const isSelected = date === cell.dateStr;
                  return (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => setDate(cell.dateStr)}
                      className={`relative flex h-10 cursor-pointer flex-col items-center justify-center rounded-lg border text-xs transition ${
                        isSelected
                          ? "border-neutral-900 bg-neutral-900 font-bold text-white shadow-sm"
                          : isMarked
                          ? "border-amber-400 bg-amber-100 font-semibold text-amber-950"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      <span>{cell.day}</span>
                      {isMarked && (
                        <span className="text-[8px] leading-none text-amber-700">★ Imp</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6"
      >
        <div className="flex items-center gap-2 text-neutral-900">
          <CalendarPlus className="h-4 w-4" />
          <h2 className="font-display text-sm tracking-wider uppercase">
            Add Important 2026 Date & Its Matter
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
              Important Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
              Tag / Chapter Badge
            </label>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="June · Turning Point"
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
              Highlight Type
            </label>
            <ThemedSelect
              className="mt-1.5"
              ariaLabel="Highlight Type"
              value={highlightType}
              onChange={(val) =>
                setHighlightType(val as "standard" | "last-sunday" | "final-day")
              }
              options={[
                { value: "standard", label: "Standard Milestone" },
                { value: "last-sunday", label: "Last Sunday Highlight" },
                { value: "final-day", label: "Final Day Highlight" },
              ]}
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
            Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="A memory we will never forget"
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <MediaDropzone
          accept="image/*,video/*"
          file={mediaFile}
          onFileSelect={setMediaFile}
          label="Drop Optional Photo or Video"
          folderHint="/nwwish/timeline"
        />

        <div>
          <label className="block text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
            Important Date Matter / Story
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write the full matter or story about why this date matters to you and Kanmani..."
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase transition hover:bg-neutral-800"
        >
          {saving ? "Saving..." : "Add Milestone"}
        </button>
      </form>

      <div className="space-y-3">
        <h3 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          Timeline Entries ({milestones.length})
        </h3>
        {milestones.map((ms, idx) => {
          const isEditing = editingId === ms.id;
          return (
            <div
              key={ms.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              {isEditing ? (
                <div className="flex-1 space-y-2.5">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="rounded border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-900"
                    />
                    <input
                      type="text"
                      value={editTag}
                      onChange={(e) => setEditTag(e.target.value)}
                      className="rounded border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-900"
                    />
                    <ThemedSelect
                      ariaLabel="Edit Highlight Type"
                      value={editHighlight}
                      onChange={(val) =>
                        setEditHighlight(val as "standard" | "last-sunday" | "final-day")
                      }
                      options={[
                        { value: "standard", label: "Standard" },
                        { value: "last-sunday", label: "Last Sunday" },
                        { value: "final-day", label: "Final Day" },
                      ]}
                    />
                  </div>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-sm text-neutral-900"
                  />
                  <textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full rounded border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-900"
                  />
                </div>
              ) : (
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-500 uppercase tracking-wider">
                    <span className="font-medium text-neutral-900">{ms.date}</span>
                    {ms.tag && (
                      <span className="rounded border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[10px] text-neutral-700">
                        {ms.tag}
                      </span>
                    )}
                    {ms.mediaUrl && (
                      <span className="rounded bg-sky-50 px-2.5 py-0.5 text-[10px] text-sky-700">
                        Has {ms.mediaType}
                      </span>
                    )}
                  </div>
                  <h4 className="font-poetic text-xl font-semibold text-neutral-900">
                    {ms.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    {ms.description}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-1.5 self-end sm:self-center">
                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(ms.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-neutral-900 px-3 py-1.5 text-xs text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Save
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(ms)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-700 hover:border-neutral-900"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                )}

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label="Move up"
                  className="cursor-pointer rounded border border-neutral-300 bg-white p-1.5 text-neutral-700 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === milestones.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label="Move down"
                  className="cursor-pointer rounded border border-neutral-300 bg-white p-1.5 text-neutral-700 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ms.id)}
                  aria-label={`Delete ${ms.title}`}
                  className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
