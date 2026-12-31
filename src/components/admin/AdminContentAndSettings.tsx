"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  KeyRound,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  AnimationLevel,
  FireworksIntensity,
  LanternSpeed,
  PageVisibility,
  SiteContent,
  TextStyleConfig,
  ThemePreset,
} from "@/lib/types";
import { DEFAULT_SITE_CONTENT } from "@/lib/defaults";
import { MediaDropzone } from "./MediaDropzone";
import { ThemedSelect } from "./ThemedSelect";

function TextStyleEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: TextStyleConfig;
  onChange: (next: TextStyleConfig) => void;
}) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <p className="text-[11px] font-medium tracking-wider text-neutral-600 uppercase">
        {label} Typography & Style
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="block text-[10px] text-neutral-500 uppercase">Font</label>
          <ThemedSelect
            className="mt-1"
            ariaLabel={`${label} font`}
            value={value.fontFamily}
            onChange={(val) =>
              onChange({ ...value, fontFamily: val as TextStyleConfig["fontFamily"] })
            }
            options={[
              { value: "serif", label: "Poetic Serif" },
              { value: "cinzel", label: "Cinematic Display" },
              { value: "sans", label: "Modern Sans" },
            ]}
          />
        </div>

        <div>
          <label className="block text-[10px] text-neutral-500 uppercase">Alignment</label>
          <ThemedSelect
            className="mt-1"
            ariaLabel={`${label} alignment`}
            value={value.alignment}
            onChange={(val) =>
              onChange({ ...value, alignment: val as TextStyleConfig["alignment"] })
            }
            options={[
              { value: "center", label: "Center" },
              { value: "left", label: "Left" },
            ]}
          />
        </div>

        <div>
          <label className="block text-[10px] text-neutral-500 uppercase">Glow</label>
          <ThemedSelect
            className="mt-1"
            ariaLabel={`${label} glow intensity`}
            value={value.glowIntensity}
            onChange={(val) =>
              onChange({
                ...value,
                glowIntensity: val as TextStyleConfig["glowIntensity"],
              })
            }
            options={[
              { value: "subtle", label: "Subtle" },
              { value: "radiant", label: "Radiant" },
              { value: "intense", label: "Intense" },
            ]}
          />
        </div>

        <div>
          <label className="block text-[10px] text-neutral-500 uppercase">Scale</label>
          <ThemedSelect
            className="mt-1"
            ariaLabel={`${label} scale`}
            value={value.scale}
            onChange={(val) =>
              onChange({ ...value, scale: val as TextStyleConfig["scale"] })
            }
            options={[
              { value: "compact", label: "Compact" },
              { value: "standard", label: "Standard" },
              { value: "grand", label: "Grand" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

export function AdminContentModule({
  draft,
  onChangeDraft,
}: {
  draft: SiteContent;
  onChangeDraft: (next: SiteContent) => void;
}) {
  const [activePageTab, setActivePageTab] = useState<
    | "all"
    | "welcome"
    | "year2026"
    | "memories"
    | "myWords"
    | "countdown"
    | "celebration"
    | "surprise"
    | "promise"
    | "voiceNote"
    | "openWhen"
    | "timeCapsule"
    | "signature"
    | "feedback"
  >("welcome");
  const section = activePageTab;

  const pageVisibility: PageVisibility = {
    ...DEFAULT_SITE_CONTENT.website.pageVisibility!,
    ...(draft.website.pageVisibility ?? {}),
  };

  const togglePageActive = (key: keyof PageVisibility) => {
    onChangeDraft({
      ...draft,
      website: {
        ...draft.website,
        pageVisibility: {
          ...pageVisibility,
          [key]: !pageVisibility[key],
        },
      },
    });
  };
  const addWordMessage = () => {
    const nextIdx = draft.myWords.messages.length + 1;
    const nextMessages = [
      ...draft.myWords.messages,
      {
        id: `msg-${Date.now()}`,
        text: "Another note from my heart... 💛",
        note: `Note ${nextIdx}`,
        sortOrder: draft.myWords.messages.length,
      },
    ];
    onChangeDraft({
      ...draft,
      myWords: { ...draft.myWords, messages: nextMessages },
    });
  };

  const removeWordMessage = (id: string) => {
    const nextMessages = draft.myWords.messages
      .filter((m) => m.id !== id)
      .map((m, idx) => ({ ...m, sortOrder: idx }));
    onChangeDraft({
      ...draft,
      myWords: { ...draft.myWords, messages: nextMessages },
    });
  };

  const moveWordMessage = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= draft.myWords.messages.length) return;
    const copy = [...draft.myWords.messages];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onChangeDraft({
      ...draft,
      myWords: {
        ...draft.myWords,
        messages: copy.map((m, i) => ({ ...m, sortOrder: i })),
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Page 1 .. Page 13 Switcher (All public pages connected as one) */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-200 bg-white p-3">
        {(
          [
            { id: "welcome", label: "Page 1 · /welcome" },
            { id: "year2026", label: "Page 2 · /2026" },
            { id: "memories", label: "Page 3 · /memories" },
            { id: "myWords", label: "Page 4 · /my-words" },
            { id: "countdown", label: "Page 5 · /countdown" },
            { id: "celebration", label: "Page 6 · /2027" },
            { id: "surprise", label: "Page 7 · /surprise" },
            { id: "promise", label: "Page 8 · /promise" },
            { id: "voiceNote", label: "Page 9 · /voice-note" },
            { id: "openWhen", label: "Page 10 · /open-when" },
            { id: "timeCapsule", label: "Page 11 · /time-capsule" },
            { id: "signature", label: "Page 12 · /signature" },
            { id: "feedback", label: "Page 13 · /feedback" },
            { id: "all", label: "Show All" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActivePageTab(item.id)}
            className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium tracking-wider uppercase transition ${
              activePageTab === item.id
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-400"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Quick Active / Inactive Status Bar for the selected page */}
      {section !== "all" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-5 py-3">
          <div className="flex items-center gap-2 text-xs text-neutral-700">
            <span className="font-semibold uppercase tracking-wider">Page Status:</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                pageVisibility[section]
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-neutral-200 text-neutral-600"
              }`}
            >
              {pageVisibility[section] ? "Active on Public Site" : "Inactive (Hidden)"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => togglePageActive(section)}
              className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium uppercase transition ${
                pageVisibility[section]
                  ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              {pageVisibility[section] ? "Set Inactive" : "Set Active"}
            </button>
            <a
              href={
                section === "year2026"
                  ? "/2026"
                  : section === "myWords"
                  ? "/my-words"
                  : section === "voiceNote"
                  ? "/voice-note?adminView=1"
                  : section === "openWhen"
                  ? "/open-when?adminView=1"
                  : section === "timeCapsule"
                  ? "/time-capsule?adminView=1"
                  : section === "celebration"
                  ? "/celebration?adminView=1"
                  : section === "surprise"
                  ? "/surprise?adminView=1"
                  : section === "promise"
                  ? "/promise?adminView=1"
                  : section === "signature"
                  ? "/signature?adminView=1"
                  : section === "feedback"
                  ? "/feedback?adminView=1"
                  : `/${section}`
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-800 uppercase hover:border-neutral-900"
            >
              <Eye className="h-3.5 w-3.5" />
              Open Page
            </a>
          </div>
        </div>
      )}

      {/* Page 1: /welcome */}
      {(section === "all" || section === "welcome") && (
      <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          Page 1 · /welcome
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Greeting
            </label>
            <input
              type="text"
              value={draft.welcome.greeting}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  welcome: { ...draft.welcome, greeting: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Button Label
            </label>
            <input
              type="text"
              value={draft.welcome.ctaLabel}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  welcome: { ...draft.welcome, ctaLabel: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Subtitle Message
          </label>
          <textarea
            rows={2}
            value={draft.welcome.subtitle}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                welcome: { ...draft.welcome, subtitle: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        <TextStyleEditor
          label="Welcome"
          value={draft.welcome.style}
          onChange={(style) =>
            onChangeDraft({ ...draft, welcome: { ...draft.welcome, style } })
          }
        />
      </section>
      )}

      {/* Page 2: /2026 */}
      {(section === "all" || section === "year2026") && (
      <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          Page 2 · /2026
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Page Title
            </label>
            <input
              type="text"
              value={draft.story2026.title}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  story2026: { ...draft.story2026, title: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Subtitle
            </label>
            <input
              type="text"
              value={draft.story2026.subtitle}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  story2026: { ...draft.story2026, subtitle: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Emotional Storytelling
          </label>
          <textarea
            rows={3}
            value={draft.story2026.storyText}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                story2026: { ...draft.story2026, storyText: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Last Sunday (Dec 27) Note
            </label>
            <textarea
              rows={2}
              value={draft.story2026.lastSundayNote}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  story2026: { ...draft.story2026, lastSundayNote: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Final Morning (Dec 31) Note
            </label>
            <textarea
              rows={2}
              value={draft.story2026.finalMorningNote}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  story2026: { ...draft.story2026, finalMorningNote: e.target.value },
                })
              }
              className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Final Evening (Dec 31) Note
          </label>
          <textarea
            rows={2}
            value={draft.story2026.finalEveningNote}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                story2026: { ...draft.story2026, finalEveningNote: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        <TextStyleEditor
          label="2026 Story"
          value={draft.story2026.style}
          onChange={(style) =>
            onChangeDraft({ ...draft, story2026: { ...draft.story2026, style } })
          }
        />
      </section>
      )}

      {/* Page 3: /memories & Page 5: /countdown */}
      {(section === "all" || section === "memories" || section === "countdown") && (
      <section className="grid gap-6 rounded-xl border border-neutral-200 bg-white p-6 md:grid-cols-2">
        {(section === "all" || section === "memories") && (
        <div className="space-y-3">
          <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
            Page 3 · /memories
          </h2>
          <input
            type="text"
            value={draft.memoriesPage.title}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                memoriesPage: { ...draft.memoriesPage, title: e.target.value },
              })
            }
            className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
          <input
            type="text"
            value={draft.memoriesPage.subtitle}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                memoriesPage: { ...draft.memoriesPage, subtitle: e.target.value },
              })
            }
            className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        )}

        {(section === "all" || section === "countdown") && (
        <div className="space-y-3">
          <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
            Page 5 · /countdown
          </h2>
          <input
            type="text"
            value={draft.countdownPage.title}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                countdownPage: { ...draft.countdownPage, title: e.target.value },
              })
            }
            className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
          <textarea
            rows={2}
            value={draft.countdownPage.poeticMessage}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                countdownPage: { ...draft.countdownPage, poeticMessage: e.target.value },
              })
            }
            className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        )}
      </section>
      )}

      {/* Page 4: /my-words */}
      {(section === "all" || section === "myWords") && (
      <section className="space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
            Page 4 · /my-words (Individual Paragraphs & Letter)
          </h2>
          <button
            type="button"
            onClick={addWordMessage}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Message Paragraph
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={draft.myWords.title}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                myWords: { ...draft.myWords, title: e.target.value },
              })
            }
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
          <input
            type="text"
            value={draft.myWords.subtitle}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                myWords: { ...draft.myWords, subtitle: e.target.value },
              })
            }
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <div className="space-y-3">
          {draft.myWords.messages.map((msg, idx) => (
            <div
              key={msg.id}
              className="flex flex-col gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 sm:flex-row sm:items-start"
            >
              <input
                type="text"
                value={msg.note ?? ""}
                onChange={(e) => {
                  const next = draft.myWords.messages.map((m) =>
                    m.id === msg.id ? { ...m, note: e.target.value } : m
                  );
                  onChangeDraft({
                    ...draft,
                    myWords: { ...draft.myWords, messages: next },
                  });
                }}
                placeholder="Label"
                className="w-full rounded border border-neutral-300 bg-white px-3 py-2 text-xs font-medium text-neutral-800 sm:w-44"
              />
              <textarea
                rows={3}
                value={msg.text}
                onChange={(e) => {
                  const next = draft.myWords.messages.map((m) =>
                    m.id === msg.id ? { ...m, text: e.target.value } : m
                  );
                  onChangeDraft({
                    ...draft,
                    myWords: { ...draft.myWords, messages: next },
                  });
                }}
                className="flex-1 rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              />
              <div className="flex items-center gap-1 self-end sm:self-center">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveWordMessage(idx, -1)}
                  className="cursor-pointer rounded border border-neutral-300 bg-white p-1.5 text-neutral-700 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === draft.myWords.messages.length - 1}
                  onClick={() => moveWordMessage(idx, 1)}
                  className="cursor-pointer rounded border border-neutral-300 bg-white p-1.5 text-neutral-700 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeWordMessage(msg.id)}
                  className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
          <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
            Handwritten Final Letter
          </h3>
          <input
            type="text"
            value={draft.myWords.handwrittenLetter.salutation}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                myWords: {
                  ...draft.myWords,
                  handwrittenLetter: {
                    ...draft.myWords.handwrittenLetter,
                    salutation: e.target.value,
                  },
                },
              })
            }
            className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900"
          />
          <textarea
            rows={4}
            value={draft.myWords.handwrittenLetter.body}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                myWords: {
                  ...draft.myWords,
                  handwrittenLetter: {
                    ...draft.myWords.handwrittenLetter,
                    body: e.target.value,
                  },
                },
              })
            }
            className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900"
          />
          <input
            type="text"
            value={draft.myWords.handwrittenLetter.signature}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                myWords: {
                  ...draft.myWords,
                  handwrittenLetter: {
                    ...draft.myWords.handwrittenLetter,
                    signature: e.target.value,
                  },
                },
              })
            }
            className="w-full rounded border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <TextStyleEditor
          label="My Words"
          value={draft.myWords.style}
          onChange={(style) =>
            onChangeDraft({ ...draft, myWords: { ...draft.myWords, style } })
          }
        />
      </section>
      )}

      {/* Page 6: /celebration (2027) */}
      {(section === "all" || section === "celebration") && (
        <AdminCelebrationModule draft={draft} onChangeDraft={onChangeDraft} />
      )}

      {/* Promise & Jesus Proverb Page */}
      {(section === "all" || section === "promise") && (
        <PromiseProverbEditor draft={draft} onChangeDraft={onChangeDraft} />
      )}

      {/* Pages 7, 9, 10, 11, 12, 13 Info & Direct Controls */}
      {(section === "surprise" ||
        section === "voiceNote" ||
        section === "openWhen" ||
        section === "timeCapsule" ||
        section === "signature" ||
        section === "feedback") && (
        <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
            {section === "surprise" && "Page 7 · /surprise (Mirror, Spin Wheel, Games & Quiz)"}
            {section === "voiceNote" && "Page 9 · /voice-note (Live Voice Recorder & Playback)"}
            {section === "openWhen" && "Page 10 · /open-when (5 Open-When Sealed Envelopes)"}
            {section === "timeCapsule" && "Page 11 · /time-capsule (Secret Countdown Capsules)"}
            {section === "signature" && "Page 12 · /signature (Made with Love by KLenny → Lalli Maa)"}
            {section === "feedback" && "Page 13 · /feedback (Star Ratings & First 2027 Date Clue)"}
          </h2>
          <p className="text-sm text-neutral-600">
            {section === "surprise" &&
              "Includes the Front-Camera Mirror Reveal, 50% ALL Date Spin Wheel, Catch My Heart, Truth or Dare, Scratch-Off Coupons, and Couple/Bestie Quiz."}
            {section === "voiceNote" &&
              "Kanmani or you can record live voice notes right on /voice-note, and every saved recording appears both there and in Admin → Feedback & Ratings. You can also upload a pre-recorded voice note under Page 8 · /promise."}
            {section === "openWhen" &&
              "Displays the 5 interactive Open-When envelopes unlocked after midnight."}
            {section === "timeCapsule" &&
              "Lets you or Kanmani seal secret messages with individual countdown timers. Secret messages stay hidden on /time-capsule until each timer ends, while you can read them anytime in Admin → Feedback & Ratings."}
            {section === "signature" &&
              "Displays the looping romantic signature transition from KLenny to Lalli Maa."}
            {section === "feedback" &&
              "Collects Kanmani's 1–5 star rating with animated mood reactions and reveals the First 2027 Date Mystery Clue (editable under Page 8 · /promise) after submission."}
          </p>
        </section>
      )}
    </div>
  );
}

function PromiseProverbEditor({
  draft,
  onChangeDraft,
}: {
  draft: SiteContent;
  onChangeDraft: (next: SiteContent) => void;
}) {
  const promiseCfg = draft.promisePage ?? DEFAULT_SITE_CONTENT.promisePage!;
  const [proverbFile, setProverbFile] = useState<File | null>(null);
  const [uploadingProverbImg, setUploadingProverbImg] = useState(false);
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [uploadingVoice, setUploadingVoice] = useState(false);

  const handleUploadVoiceNote = async (file: File) => {
    setVoiceFile(file);
    setUploadingVoice(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "music");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; mediaKind?: string };
      if (res.ok && data.url && data.mediaKind === "audio") {
        onChangeDraft({
          ...draft,
          promisePage: { ...promiseCfg, voiceNoteUrl: data.url },
        });
      }
    } finally {
      setUploadingVoice(false);
    }
  };

  const handleUploadProverbImage = async (file: File) => {
    setProverbFile(file);
    setUploadingProverbImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "celebration");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; mediaKind?: string };
      if (res.ok && data.url && data.mediaKind === "image") {
        onChangeDraft({
          ...draft,
          promisePage: { ...promiseCfg, jesusProverbImageUrl: data.url },
        });
      }
    } finally {
      setUploadingProverbImg(false);
    }
  };

  return (
    <section className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          2027 Heart Promise &amp; Jesus Proverb (/promise)
        </h2>
        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[10px] font-medium text-neutral-600 uppercase">
          Page: /promise
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Eyebrow Label
          </label>
          <input
            type="text"
            value={promiseCfg.eyebrow}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                promisePage: { ...promiseCfg, eyebrow: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Page Title
          </label>
          <input
            type="text"
            value={promiseCfg.title}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                promisePage: { ...promiseCfg, title: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Promise Paragraphs
          </label>
          <button
            type="button"
            onClick={() =>
              onChangeDraft({
                ...draft,
                promisePage: {
                  ...promiseCfg,
                  paragraphs: [
                    ...promiseCfg.paragraphs,
                    "Another promise from my heart for 2027. 💛",
                  ],
                },
              })
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-800 hover:border-neutral-900"
          >
            <Plus className="h-3.5 w-3.5" /> Add Paragraph
          </button>
        </div>
        {promiseCfg.paragraphs.map((p, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <textarea
              rows={2}
              value={p}
              onChange={(e) => {
                const next = [...promiseCfg.paragraphs];
                next[idx] = e.target.value;
                onChangeDraft({
                  ...draft,
                  promisePage: { ...promiseCfg, paragraphs: next },
                });
              }}
              className="flex-1 rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
            />
            <button
              type="button"
              onClick={() => {
                const next = promiseCfg.paragraphs.filter((_, i) => i !== idx);
                onChangeDraft({
                  ...draft,
                  promisePage: { ...promiseCfg, paragraphs: next },
                });
              }}
              aria-label="Delete paragraph"
              className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
          Jesus Proverb / Verse (Text &amp; Optional Image)
        </h3>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Section Heading
          </label>
          <input
            type="text"
            value={promiseCfg.jesusProverbTitle}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                promisePage: { ...promiseCfg, jesusProverbTitle: e.target.value },
              })
            }
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Jesus Proverb Text
          </label>
          <textarea
            rows={3}
            value={promiseCfg.jesusProverbText}
            placeholder="Paste or type the Jesus proverb / Bible verse for her here..."
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                promisePage: { ...promiseCfg, jesusProverbText: e.target.value },
              })
            }
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Blessing Caption
          </label>
          <input
            type="text"
            value={promiseCfg.jesusProverbCaption}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                promisePage: { ...promiseCfg, jesusProverbCaption: e.target.value },
              })
            }
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <MediaDropzone
          accept="image/*"
          file={proverbFile}
          onFileSelect={(f) => {
            if (f) void handleUploadProverbImage(f);
            else setProverbFile(null);
          }}
          label="Upload Jesus Proverb Image (Optional)"
          folderHint="/nwwish/celebration"
        />
        {uploadingProverbImg && (
          <p className="text-xs text-neutral-600">Uploading proverb image...</p>
        )}
        {promiseCfg.jesusProverbImageUrl && (
          <div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={promiseCfg.jesusProverbImageUrl}
              alt="Jesus Proverb"
              className="h-20 w-28 rounded-lg border border-neutral-200 object-cover"
            />
            <button
              type="button"
              onClick={() => {
                setProverbFile(null);
                onChangeDraft({
                  ...draft,
                  promisePage: { ...promiseCfg, jesusProverbImageUrl: null },
                });
              }}
              className="cursor-pointer rounded border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700"
            >
              Remove Proverb Image
            </button>
          </div>
        )}
      </div>

      {/* Personal Voice Note & First 2027 Date Clue */}
      <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
        <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
          Personal Voice Note &amp; First 2027 Date Mystery Clue
        </h3>
        <MediaDropzone
          accept="audio/*"
          file={voiceFile}
          onFileSelect={(f) => {
            if (f) void handleUploadVoiceNote(f);
            else setVoiceFile(null);
          }}
          label="Upload Personal Voice Note (.mp3 / .m4a / .wav)"
          folderHint="/nwwish/music"
        />
        {uploadingVoice && (
          <p className="text-xs text-neutral-600">Uploading voice note...</p>
        )}
        {promiseCfg.voiceNoteUrl && (
          <div className="flex flex-wrap items-center gap-3">
            <audio controls src={promiseCfg.voiceNoteUrl} className="h-9" />
            <button
              type="button"
              onClick={() => {
                setVoiceFile(null);
                onChangeDraft({
                  ...draft,
                  promisePage: { ...promiseCfg, voiceNoteUrl: null },
                });
              }}
              className="cursor-pointer rounded border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700"
            >
              Remove Voice Note
            </button>
          </div>
        )}

        <div className="grid gap-3 pt-2 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Date Clue Title (/feedback finale)
            </label>
            <input
              type="text"
              value={promiseCfg.nextDateClueTitle ?? ""}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  promisePage: { ...promiseCfg, nextDateClueTitle: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Date Clue Dress / Extra Hint
            </label>
            <input
              type="text"
              value={promiseCfg.nextDateClueHint ?? ""}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  promisePage: { ...promiseCfg, nextDateClueHint: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
            />
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Date Mystery Clue Message
          </label>
          <textarea
            rows={2}
            value={promiseCfg.nextDateClueText ?? ""}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                promisePage: { ...promiseCfg, nextDateClueText: e.target.value },
              })
            }
            className="mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
          />
        </div>
      </div>
    </section>
  );
}

export function AdminCelebrationModule({
  draft,
  onChangeDraft,
}: {
  draft: SiteContent;
  onChangeDraft: (next: SiteContent) => void;
}) {
  const celeb = draft.celebration;
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const handleUploadCelebrationVideo = async (file: File) => {
    setVideoFile(file);
    setUploadingVideo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "celebration");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; mediaKind?: string };
      if (res.ok && data.url && data.mediaKind === "video") {
        onChangeDraft({
          ...draft,
          celebration: { ...celeb, celebrationVideoUrl: data.url },
        });
      }
    } finally {
      setUploadingVideo(false);
    }
  };

  const addWish = () => {
    onChangeDraft({
      ...draft,
      celebration: {
        ...celeb,
        wishes2027: [
          ...(celeb.wishes2027 ?? []),
          "I want to make another unforgettable 2027 moment with you. ✨💛",
        ],
      },
    });
  };

  const updateWish = (idx: number, value: string) => {
    const next = (celeb.wishes2027 ?? []).map((w, i) => (i === idx ? value : w));
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, wishes2027: next },
    });
  };

  const removeWish = (idx: number) => {
    const next = (celeb.wishes2027 ?? []).filter((_, i) => i !== idx);
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, wishes2027: next },
    });
  };

  const addStory = () => {
    const current = celeb.stories2027 ?? [];
    onChangeDraft({
      ...draft,
      celebration: {
        ...celeb,
        stories2027: [
          ...current,
          {
            id: `st-${Date.now()}`,
            chapterTag: `Chapter ${current.length + 1} · 2027`,
            title: "Another Story Waiting For Us ✨",
            moodEmoji: "💛",
            body: "Write a heartfelt 2027 story or memory plan for Kanmani here...",
          },
        ],
      },
    });
  };

  const updateStory = (
    idx: number,
    patch: Partial<{ chapterTag: string; title: string; body: string; moodEmoji: string }>
  ) => {
    const next = (celeb.stories2027 ?? []).map((st, i) =>
      i === idx ? { ...st, ...patch } : st
    );
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, stories2027: next },
    });
  };

  const removeStory = (idx: number) => {
    const next = (celeb.stories2027 ?? []).filter((_, i) => i !== idx);
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, stories2027: next },
    });
  };

  const addPromise = () => {
    const current = celeb.promises2027 ?? [];
    onChangeDraft({
      ...draft,
      celebration: {
        ...celeb,
        promises2027: [
          ...current,
          {
            id: `pr-${Date.now()}`,
            frontTitle: "My 2027 Promise",
            backMessage: "I will always stand beside you in every chapter of 2027. 💛",
            emoji: "🤞",
          },
        ],
      },
    });
  };

  const updatePromise = (
    idx: number,
    patch: Partial<{ frontTitle: string; backMessage: string; emoji: string }>
  ) => {
    const next = (celeb.promises2027 ?? []).map((pr, i) =>
      i === idx ? { ...pr, ...patch } : pr
    );
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, promises2027: next },
    });
  };

  const removePromise = (idx: number) => {
    const next = (celeb.promises2027 ?? []).filter((_, i) => i !== idx);
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, promises2027: next },
    });
  };

  const addBucketItem = () => {
    const current = celeb.bucketList2027 ?? [];
    onChangeDraft({
      ...draft,
      celebration: {
        ...celeb,
        bucketList2027: [
          ...current,
          {
            id: `bk-${Date.now()}`,
            title: "New 2027 Adventure Together",
            subtitle: "A special outing, coffee meetup, or celebration plan.",
            seasonTag: "2027 Plan",
            emoji: "✨",
          },
        ],
      },
    });
  };

  const updateBucketItem = (
    idx: number,
    patch: Partial<{ title: string; subtitle: string; seasonTag: string; emoji: string }>
  ) => {
    const next = (celeb.bucketList2027 ?? []).map((bk, i) =>
      i === idx ? { ...bk, ...patch } : bk
    );
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, bucketList2027: next },
    });
  };

  const removeBucketItem = (idx: number) => {
    const next = (celeb.bucketList2027 ?? []).filter((_, i) => i !== idx);
    onChangeDraft({
      ...draft,
      celebration: { ...celeb, bucketList2027: next },
    });
  };

  return (
    <div className="space-y-6 rounded-xl border border-neutral-200 bg-white p-6">
      <div className="flex items-center gap-2 text-neutral-900">
        <Sparkles className="h-4 w-4" />
        <h2 className="font-display text-sm tracking-wider uppercase">
          Countdown Target & 2027 Celebration Settings
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            New Year Greeting
          </label>
          <input
            type="text"
            value={celeb.greeting}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                celebration: { ...celeb, greeting: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Replay Button Label
          </label>
          <input
            type="text"
            value={celeb.replayLabel}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                celebration: { ...celeb, replayLabel: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-neutral-600 uppercase">
          Blessing Message
        </label>
        <textarea
          rows={2}
          value={celeb.blessing}
          onChange={(e) =>
            onChangeDraft({
              ...draft,
              celebration: { ...celeb, blessing: e.target.value },
            })
          }
          className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
        />
      </div>

      <div>
        <label className="block text-[11px] font-medium text-neutral-600 uppercase">
          Final Personal Message
        </label>
        <textarea
          rows={3}
          value={celeb.personalMessage}
          onChange={(e) =>
            onChangeDraft({
              ...draft,
              celebration: { ...celeb, personalMessage: e.target.value },
            })
          }
          className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Fireworks Intensity
          </label>
          <ThemedSelect
            className="mt-1.5"
            ariaLabel="Fireworks Intensity"
            value={celeb.fireworksIntensity}
            onChange={(val) =>
              onChangeDraft({
                ...draft,
                celebration: {
                  ...celeb,
                  fireworksIntensity: val as FireworksIntensity,
                },
              })
            }
            options={[
              { value: "gentle", label: "Gentle" },
              { value: "grand", label: "Grand" },
              { value: "spectacular", label: "Spectacular" },
            ]}
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            3D Sky Lantern Count ({celeb.lanternCount})
          </label>
          <input
            type="range"
            min={40}
            max={240}
            step={10}
            value={celeb.lanternCount}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                celebration: { ...celeb, lanternCount: Number(e.target.value) },
              })
            }
            className="mt-3 w-full accent-neutral-900 cursor-pointer"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Lantern Motion Speed
          </label>
          <ThemedSelect
            className="mt-1.5"
            ariaLabel="Lantern Motion Speed"
            value={celeb.lanternSpeed}
            onChange={(val) =>
              onChangeDraft({
                ...draft,
                celebration: {
                  ...celeb,
                  lanternSpeed: val as LanternSpeed,
                },
              })
            }
            options={[
              { value: "slow", label: "Slow & Poetic" },
              { value: "serene", label: "Serene" },
              { value: "lively", label: "Lively" },
            ]}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Target Date & Time (Wall Clock, ISO)
          </label>
          <input
            type="text"
            value={celeb.targetIso}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                celebration: { ...celeb, targetIso: e.target.value },
              })
            }
            placeholder="2027-01-01T00:00:00"
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Countdown Timezone (IANA)
          </label>
          <input
            type="text"
            value={celeb.timezone}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                celebration: { ...celeb, timezone: e.target.value },
              })
            }
            placeholder="Asia/Kolkata"
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>
      </div>

      {/* 2027 Wishes List */}
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
              2027 Wishes & Promises For Kanmani
            </h3>
            <p className="text-xs text-neutral-500">
              Shown during the 2027 celebration (coffee date, special plans, love notes).
            </p>
          </div>
          <button
            type="button"
            onClick={addWish}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add 2027 Wish
          </button>
        </div>

        <div className="space-y-2.5">
          {(celeb.wishes2027 ?? []).map((wish, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <textarea
                rows={2}
                value={wish}
                onChange={(e) => updateWish(idx, e.target.value)}
                className="flex-1 rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
              />
              <button
                type="button"
                onClick={() => removeWish(idx)}
                className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-2 text-rose-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2027 Stories / Storybook Chapters */}
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
              Our 2027 Stories & Storybook Chapters
            </h3>
            <p className="text-xs text-neutral-500">
              Interactive multi-chapter 2027 stories shown inside /celebration.
            </p>
          </div>
          <button
            type="button"
            onClick={addStory}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add 2027 Story
          </button>
        </div>

        <div className="space-y-3">
          {(celeb.stories2027 ?? []).map((story, idx) => (
            <div key={story.id} className="space-y-2 rounded-lg border border-neutral-200 bg-white p-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={story.moodEmoji}
                  onChange={(e) => updateStory(idx, { moodEmoji: e.target.value })}
                  className="w-16 rounded border border-neutral-300 px-2 py-1.5 text-center text-sm"
                  placeholder="☕"
                />
                <input
                  type="text"
                  value={story.chapterTag}
                  onChange={(e) => updateStory(idx, { chapterTag: e.target.value })}
                  className="flex-1 rounded border border-neutral-300 px-3 py-1.5 text-xs text-neutral-900"
                  placeholder="Chapter tag"
                />
                <button
                  type="button"
                  onClick={() => removeStory(idx)}
                  className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={story.title}
                onChange={(e) => updateStory(idx, { title: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-900"
                placeholder="Story title"
              />
              <textarea
                rows={3}
                value={story.body}
                onChange={(e) => updateStory(idx, { body: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                placeholder="Story content..."
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2027 Tap-to-Open Promises */}
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
              2027 Sealed Promises (Tap-to-Open Cards)
            </h3>
            <p className="text-xs text-neutral-500">
              Sealed promise cards Kanmani can tap open during the 2027 finale.
            </p>
          </div>
          <button
            type="button"
            onClick={addPromise}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Promise
          </button>
        </div>

        <div className="space-y-2.5">
          {(celeb.promises2027 ?? []).map((pr, idx) => (
            <div key={pr.id} className="space-y-2 rounded-lg border border-neutral-200 bg-white p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={pr.emoji}
                  onChange={(e) => updatePromise(idx, { emoji: e.target.value })}
                  className="w-16 rounded border border-neutral-300 px-2 py-1.5 text-center text-sm"
                />
                <input
                  type="text"
                  value={pr.frontTitle}
                  onChange={(e) => updatePromise(idx, { frontTitle: e.target.value })}
                  className="flex-1 rounded border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-900"
                />
                <button
                  type="button"
                  onClick={() => removePromise(idx)}
                  className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={pr.backMessage}
                onChange={(e) => updatePromise(idx, { backMessage: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900"
              />
            </div>
          ))}
        </div>
      </div>

      {/* 2027 Bucket List */}
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
              2027 Interactive Bucket List
            </h3>
            <p className="text-xs text-neutral-500">
              Interactive plan cards Kanmani can check off during 2027.
            </p>
          </div>
          <button
            type="button"
            onClick={addBucketItem}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-neutral-900 px-3 py-1.5 text-xs text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Plan
          </button>
        </div>

        <div className="space-y-2.5">
          {(celeb.bucketList2027 ?? []).map((item, idx) => (
            <div key={item.id} className="space-y-2 rounded-lg border border-neutral-200 bg-white p-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={item.emoji}
                  onChange={(e) => updateBucketItem(idx, { emoji: e.target.value })}
                  className="w-16 rounded border border-neutral-300 px-2 py-1.5 text-center text-sm"
                />
                <input
                  type="text"
                  value={item.seasonTag}
                  onChange={(e) => updateBucketItem(idx, { seasonTag: e.target.value })}
                  className="w-40 rounded border border-neutral-300 px-3 py-1.5 text-xs text-neutral-900"
                  placeholder="Season / Tag"
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateBucketItem(idx, { title: e.target.value })}
                  className="flex-1 rounded border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-900"
                />
                <button
                  type="button"
                  onClick={() => removeBucketItem(idx)}
                  className="cursor-pointer rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={item.subtitle}
                onChange={(e) => updateBucketItem(idx, { subtitle: e.target.value })}
                className="w-full rounded border border-neutral-300 px-3 py-1.5 text-xs text-neutral-700"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Optional Video Lantern Backdrop */}
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
        <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-800 uppercase">
          Optional Video-Lantern Backdrop (MP4 / WebM)
        </h3>
        <p className="text-xs text-neutral-500">
          By default, /celebration renders the real-time 3D WebGL paper lanterns & fireworks. You can optionally drag & drop a looping lantern video behind it.
        </p>
        <MediaDropzone
          accept="video/*"
          file={videoFile}
          onFileSelect={(f) => {
            if (f) {
              void handleUploadCelebrationVideo(f);
            } else {
              setVideoFile(null);
            }
          }}
          label="Drop or Choose Celebration Video"
          folderHint="/nwwish/celebration"
        />
        <div className="flex flex-wrap items-center gap-3">
          {uploadingVideo && (
            <span className="text-xs text-neutral-700">Uploading to ImageKit (/nwwish/celebration)...</span>
          )}
          {celeb.celebrationVideoUrl && (
            <button
              type="button"
              onClick={() => {
                setVideoFile(null);
                onChangeDraft({
                  ...draft,
                  celebration: { ...celeb, celebrationVideoUrl: null },
                });
              }}
              className="cursor-pointer rounded border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700"
            >
              Remove Custom Video
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminWebsiteSettingsModule({
  draft,
  onChangeDraft,
  onSaveDraft,
  onPublish,
  onTogglePreview,
  previewEnabled,
  onNotify,
}: {
  draft: SiteContent;
  onChangeDraft: (next: SiteContent) => void;
  onSaveDraft: () => Promise<void>;
  onPublish: () => Promise<void>;
  onTogglePreview: (enable: boolean) => Promise<void>;
  previewEnabled: boolean;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPwd, setUpdatingPwd] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPwd(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Password update failed");
      setCurrentPassword("");
      setNewPassword("");
      onNotify("Administrator password updated.");
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to update password.", true);
    } finally {
      setUpdatingPwd(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
          Website Appearance & Publishing Controls
        </h2>

        <div>
          <label className="block text-[11px] font-medium text-neutral-600 uppercase">
            Website Title
          </label>
          <input
            type="text"
            value={draft.website.websiteTitle}
            onChange={(e) =>
              onChangeDraft({
                ...draft,
                website: { ...draft.website, websiteTitle: e.target.value },
              })
            }
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Color Theme
            </label>
            <ThemedSelect
              className="mt-1.5"
              ariaLabel="Color Theme"
              value={draft.website.theme}
              onChange={(val) =>
                onChangeDraft({
                  ...draft,
                  website: { ...draft.website, theme: val as ThemePreset },
                })
              }
              options={[
                { value: "midnight-gold", label: "Midnight Blue & Metallic Gold" },
                { value: "royal-sapphire", label: "Royal Sapphire & Champagne" },
                { value: "obsidian-champagne", label: "Obsidian Black & Warm Gold" },
              ]}
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-neutral-600 uppercase">
              Animation Level
            </label>
            <ThemedSelect
              className="mt-1.5"
              ariaLabel="Animation Level"
              value={draft.website.animationLevel}
              onChange={(val) =>
                onChangeDraft({
                  ...draft,
                  website: {
                    ...draft.website,
                    animationLevel: val as AnimationLevel,
                  },
                })
              }
              options={[
                { value: "cinematic", label: "Cinematic Full" },
                { value: "balanced", label: "Balanced Performance" },
                { value: "reduced", label: "Reduced Motion" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-xs font-semibold tracking-wider text-neutral-900 uppercase">
                Page Active / Inactive Controls
              </h3>
              <p className="text-xs text-neutral-500">
                Toggle any page Active or Inactive on the public site (Remember to click Publish to Site).
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                { key: "welcome", label: "Welcome (/welcome)" },
                { key: "year2026", label: "2026 Timeline (/2026)" },
                { key: "memories", label: "Memories (/memories)" },
                { key: "myWords", label: "My Words (/my-words)" },
                { key: "countdown", label: "Countdown (/countdown)" },
                { key: "celebration", label: "2027 Celebration (/celebration)" },
                { key: "surprise", label: "2027 Surprise (/surprise)" },
                { key: "promise", label: "Promise & Proverb (/promise)" },
                { key: "voiceNote", label: "Voice Notes (/voice-note)" },
                { key: "openWhen", label: "Open When Letters (/open-when)" },
                { key: "timeCapsule", label: "Time Capsule (/time-capsule)" },
                { key: "signature", label: "Signature (/signature)" },
                { key: "feedback", label: "Feedback (/feedback)" },
              ] as Array<{ key: keyof PageVisibility; label: string }>
            ).map((pg) => {
              const currentVis: PageVisibility = {
                ...DEFAULT_SITE_CONTENT.website.pageVisibility!,
                ...(draft.website.pageVisibility ?? {}),
              };
              const isActive = currentVis[pg.key];
              return (
                <button
                  key={pg.key}
                  type="button"
                  onClick={() =>
                    onChangeDraft({
                      ...draft,
                      website: {
                        ...draft.website,
                        pageVisibility: {
                          ...currentVis,
                          [pg.key]: !isActive,
                        },
                      },
                    })
                  }
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition ${
                    isActive
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-neutral-300 bg-white text-neutral-500"
                  }`}
                >
                  <span className="truncate">{pg.label}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      isActive
                        ? "bg-emerald-600 text-white"
                        : "bg-neutral-200 text-neutral-600"
                    }`}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onSaveDraft}
            className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium tracking-wider text-neutral-800 uppercase hover:border-neutral-900"
          >
            Save as Draft
          </button>

          <button
            type="button"
            onClick={() => onTogglePreview(!previewEnabled)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-medium tracking-wider uppercase ${
              previewEnabled
                ? "border-sky-300 bg-sky-50 text-sky-800"
                : "border-neutral-300 bg-white text-neutral-700"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {previewEnabled ? "Disable Draft Preview" : "Preview Draft Changes"}
          </button>

          <button
            type="button"
            onClick={onPublish}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-neutral-900 px-5 py-2 text-xs font-medium tracking-wider text-white uppercase hover:bg-neutral-800"
          >
            <Send className="h-3.5 w-3.5" />
            Publish Changes Live
          </button>
        </div>
      </section>

      {/* Change Admin Password */}
      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6"
      >
        <div className="flex items-center gap-2 text-neutral-900">
          <KeyRound className="h-4 w-4" />
          <h2 className="font-display text-sm tracking-wider uppercase">
            Security · Change Admin Password
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
          <input
            type="password"
            required
            minLength={4}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 4 characters)"
            className="rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2 text-sm text-neutral-900"
          />
        </div>

        <button
          type="submit"
          disabled={updatingPwd}
          className="cursor-pointer rounded-lg bg-neutral-900 px-5 py-2.5 text-xs font-medium tracking-wider text-white uppercase hover:bg-neutral-800"
        >
          {updatingPwd ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
