"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Music,
  Save,
  Search,
  Send,
  Settings,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useExperience } from "@/components/ExperienceProvider";
import { primeFireworkAudio } from "@/lib/fireworkAudio";
import type {
  AdminStats,
  Album,
  FeedbackEntry,
  MemoryItem,
  MusicTrack,
  SiteContent,
  SiteDocument,
  TimelineMilestone,
} from "@/lib/types";
import {
  AdminCelebrationModule,
  AdminContentModule,
  AdminWebsiteSettingsModule,
} from "./AdminContentAndSettings";
import { AdminMediaModule } from "./AdminMediaModule";
import { AdminMusicModule } from "./AdminMusicModule";
import { AdminTimelineModule } from "./AdminTimelineModule";
import type { AdminDashboardData, AdminTab } from "./AdminTypes";

interface Props {
  adminEmail: string;
  initialTab?: AdminTab;
  initialDoc: SiteDocument;
  initialStats: AdminStats;
  initialAlbums: Album[];
  initialMemories: MemoryItem[];
  initialMilestones: TimelineMilestone[];
  initialTracks: MusicTrack[];
  initialFeedback: FeedbackEntry[];
  initialPreviewEnabled: boolean;
}

function formatDeterministicTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const SIDEBAR_GROUPS: Array<{
  heading: string;
  items: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}> = [
  {
    heading: "OVERVIEW",
    items: [{ id: "overview", label: "DASHBOARD", icon: LayoutDashboard }],
  },
  {
    heading: "STORY & GALLERY",
    items: [
      { id: "content", label: "CONTENT & WORDS", icon: FileText },
      { id: "media", label: "MEDIA & ALBUMS", icon: ImageIcon },
      { id: "timeline", label: "2026 TIMELINE", icon: CalendarClock },
    ],
  },
  {
    heading: "AUDIO & 2027",
    items: [
      { id: "music", label: "MUSIC", icon: Music },
      { id: "celebration", label: "2027 CELEBRATION", icon: Sparkles },
      { id: "feedback", label: "FEEDBACK & RATINGS", icon: Star },
    ],
  },
  {
    heading: "SYSTEM",
    items: [{ id: "settings", label: "WEBSITE & SECURITY", icon: Settings }],
  },
];

const ALL_TABS = SIDEBAR_GROUPS.flatMap((g) => g.items);

export function AdminDashboard({
  adminEmail,
  initialTab = "overview",
  initialDoc,
  initialStats,
  initialAlbums,
  initialMemories,
  initialMilestones,
  initialTracks,
  initialFeedback,
  initialPreviewEnabled,
}: Props) {
  const router = useRouter();
  const { refreshBundle } = useExperience();

  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [doc, setDoc] = useState<SiteDocument>(initialDoc);
  const [draft, setDraft] = useState<SiteContent>(initialDoc.draft);
  const [stats, setStats] = useState<AdminStats>(initialStats);
  const [albums, setAlbums] = useState<Album[]>(initialAlbums);
  const [memories, setMemories] = useState<MemoryItem[]>(initialMemories);
  const [milestones, setMilestones] = useState<TimelineMilestone[]>(initialMilestones);
  const [tracks, setTracks] = useState<MusicTrack[]>(initialTracks);
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>(initialFeedback);
  const [previewEnabled, setPreviewEnabled] = useState<boolean>(initialPreviewEnabled);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const refreshAll = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as AdminDashboardData;
      setDoc(data.doc);
      setDraft(data.doc.draft);
      setStats(data.stats);
      setAlbums(data.albums);
      setMemories(data.memories);
      setMilestones(data.milestones);
      setTracks(data.tracks);
      setFeedbackList(data.feedback ?? []);
      setPreviewEnabled(data.previewEnabled);
      await refreshBundle();
    }
  }, [refreshBundle, router]);

  const saveContent = async (publish: boolean, overrideContent?: SiteContent) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: overrideContent ?? draft,
          publish,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      await refreshAll();
      notify(publish ? "Changes saved and published live!" : "Draft saved.");
    } catch {
      notify("Failed to save changes.", true);
    } finally {
      setSaving(false);
    }
  };

  const publishExistingDraft = async () => {
    setSaving(true);
    try {
      const saveRes = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft, publish: true }),
      });
      if (!saveRes.ok) throw new Error("Publish failed");
      await refreshAll();
      notify("All changes published live!");
    } catch {
      notify("Failed to publish changes.", true);
    } finally {
      setSaving(false);
    }
  };

  const openNormalWebsite = async () => {
    await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "preview-off" }),
    });
    setPreviewEnabled(false);
    await refreshBundle();
    window.open("/welcome", "_blank", "noopener,noreferrer");
  };

  const togglePreview = async (enable: boolean, targetPath = "/celebration?adminView=1") => {
    if (enable) {
      primeFireworkAudio();
      await saveContent(false);
    }
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: enable ? "preview-on" : "preview-off" }),
    });
    if (res.ok) {
      setPreviewEnabled(enable);
      await refreshBundle();
      if (enable) {
        router.push(targetPath);
        return;
      }
      notify("Returned to published view.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleMemoriesCount = useMemo(
    () => memories.filter((m) => !m.isHidden).length,
    [memories]
  );

  const activeTabLabel = ALL_TABS.find((t) => t.id === tab)?.label ?? "DASHBOARD";

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
          <div className="flex items-center gap-2.5">
            <LayoutGrid className="h-4 w-4 text-neutral-900" />
            <span className="font-display text-sm tracking-[0.26em] text-neutral-900 uppercase">
              ADMIN
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-neutral-500 hover:bg-neutral-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 px-3 py-5">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1.5">
              <p className="px-3 text-[10px] font-medium tracking-[0.22em] text-neutral-400 uppercase">
                {group.heading}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[11px] font-medium tracking-[0.14em] uppercase transition ${
                        active
                          ? "bg-neutral-900 text-white shadow-sm"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Dedicated Admin Full Site & 2027 Inside View */}
          <div className="space-y-1.5 border-t border-neutral-200 pt-4">
            <p className="px-3 text-[10px] font-medium tracking-[0.22em] text-neutral-400 uppercase">
              ADMIN PREVIEW SITE
            </p>
            <Link
              href="/admin/site"
              className="flex w-full items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-[11px] font-medium tracking-[0.14em] text-neutral-800 uppercase transition hover:border-neutral-900 hover:bg-neutral-100"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
              <span className="truncate">ADMIN 2027 SITE</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-200 p-4 text-[11px] text-neutral-500">
        <p className="truncate font-medium text-neutral-800">Admin: {adminEmail}</p>
        <p className="mt-0.5 uppercase tracking-wider text-neutral-400">
          Engine: {stats.backendMode}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fafaf9] text-neutral-900 lg:h-screen lg:overflow-hidden">
      <div className="flex min-h-screen lg:h-full">
        {/* Desktop Left Sidebar (fixed in place, no scrollbar) */}
        <aside className="hidden w-60 shrink-0 border-r border-neutral-200 bg-white lg:block lg:h-full">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 h-full w-64 overflow-y-auto border-r border-neutral-200 bg-white shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Right Main Content Area (header fixed, inner tab <main> scrolls) */}
        <div className="flex min-w-0 flex-1 flex-col lg:h-full lg:overflow-hidden">
          {/* Top White Utility Bar */}
          <header className="z-30 flex shrink-0 flex-col gap-2.5 border-b border-neutral-200 bg-white px-4 py-3 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center justify-between gap-2 xl:justify-start">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open menu"
                  className="rounded-lg border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-100 lg:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <span className="font-display text-xs tracking-[0.2em] text-neutral-900 uppercase lg:hidden">
                  Admin
                </span>
              </div>

              <div className="relative flex-1 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH PAGES OR MATTER..."
                  className="w-full rounded border border-neutral-200 bg-neutral-50 py-1.5 pl-8 pr-3 text-[11px] tracking-wider text-neutral-800 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none sm:w-52"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
              <button
                type="button"
                onClick={openNormalWebsite}
                title="Open Normal Visitor Website (Without 2027)"
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded border border-neutral-300 bg-white px-2.5 py-2 sm:py-1.5 text-[10px] font-medium tracking-[0.12em] text-neutral-800 uppercase transition hover:border-neutral-900"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Normal Site</span>
              </button>

              <Link
                href="/admin/site"
                title="Open Protected Admin Site with 2027 Inside"
                className="inline-flex items-center justify-center gap-1.5 rounded border border-amber-300 bg-amber-50 px-2.5 py-2 sm:py-1.5 text-[10px] font-medium tracking-[0.12em] text-amber-900 uppercase transition hover:bg-amber-100"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Admin 2027</span>
              </Link>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveContent(false)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded border border-neutral-300 bg-white px-2.5 py-2 sm:py-1.5 text-[10px] font-medium tracking-[0.12em] text-neutral-800 uppercase transition hover:border-neutral-900 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5 shrink-0" />
                <span>Save Draft</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => saveContent(true)}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded bg-neutral-900 px-3 py-2 sm:py-1.5 text-[10px] font-medium tracking-[0.12em] text-white uppercase transition hover:bg-neutral-800 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5 shrink-0" />
                <span>{saving ? "Saving..." : "Publish"}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="col-span-2 sm:col-span-1 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded border border-rose-200 bg-rose-50 px-2.5 py-2 sm:py-1.5 text-[10px] font-medium tracking-[0.12em] text-rose-700 uppercase transition hover:bg-rose-100"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </header>

          {/* Main Workspace (scrolls inside the active tab) */}
          <main className="flex-1 lg:overflow-y-auto">
            <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl tracking-[0.22em] text-neutral-900 uppercase sm:text-2xl">
                {activeTabLabel}
              </h1>
              <span className="text-xs text-neutral-500">
                Last updated: {formatDeterministicTimestamp(doc.lastUpdatedAt)} IST
              </span>
            </div>

            {toast && (
              <div
                role="status"
                className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs ${
                  toast.isError
                    ? "border-rose-200 bg-rose-50 text-rose-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toast.msg}</span>
              </div>
            )}

            {tab === "overview" && (
              <div className="space-y-6">
                {/* Needs Attention / Publication Status Card */}
                <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-4">
                    <div>
                      <h2 className="font-display text-sm tracking-[0.18em] text-neutral-900 uppercase">
                        Needs Attention
                      </h2>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Draft status, hidden gallery items, and 2027 countdown readiness.
                      </p>
                    </div>
                    <span className="rounded border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[10px] font-medium tracking-widest text-neutral-600 uppercase">
                      {doc.hasUnpublishedChanges ? "1 Draft Pending" : "0 Items"}
                    </span>
                  </div>
                  <div className="px-5 py-5 text-center text-xs text-neutral-500">
                    {doc.hasUnpublishedChanges ? (
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <span className="text-amber-700">
                          You have unpublished draft changes waiting to go live.
                        </span>
                        <button
                          type="button"
                          onClick={publishExistingDraft}
                          className="cursor-pointer rounded bg-neutral-900 px-3 py-1.5 text-[11px] font-medium text-white uppercase"
                        >
                          Publish Now
                        </button>
                      </div>
                    ) : (
                      <span>
                        Everything is published and synced. Published on{" "}
                        {formatDeterministicTimestamp(doc.publishedAt)} IST.
                      </span>
                    )}
                  </div>
                </section>

                {/* 4 Pastel Metric Cards */}
                <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-5">
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-emerald-700 uppercase">
                      <ImageIcon className="h-4 w-4" />
                      <span>Total Memories</span>
                    </div>
                    <p className="mt-2 font-display text-3xl text-emerald-900">
                      {stats.totalMemories}
                    </p>
                    <p className="mt-1 text-xs text-emerald-700/80">
                      {visibleMemoriesCount} visible · {stats.totalAlbums} albums
                    </p>
                  </div>

                  <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-5">
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-sky-700 uppercase">
                      <Film className="h-4 w-4" />
                      <span>Photos & Videos</span>
                    </div>
                    <p className="mt-2 font-display text-3xl text-sky-900">
                      {stats.photoCount} / {stats.videoCount}
                    </p>
                    <p className="mt-1 text-xs text-sky-700/80">
                      {stats.photoCount} photos · {stats.videoCount} videos
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-5">
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-amber-800 uppercase">
                      <CalendarClock className="h-4 w-4" />
                      <span>2026 Timeline</span>
                    </div>
                    <p className="mt-2 font-display text-3xl text-amber-950">
                      {stats.totalMilestones}
                    </p>
                    <p className="mt-1 text-xs text-amber-800/80">
                      Important dates & stories
                    </p>
                  </div>

                  <div className="rounded-xl border border-violet-200/80 bg-violet-50/70 p-5">
                    <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-violet-700 uppercase">
                      <Sparkles className="h-4 w-4" />
                      <span>Feedback & Ratings</span>
                    </div>
                    <p className="mt-2 font-display text-3xl text-violet-950">
                      {feedbackList.length}
                    </p>
                    <p className="mt-1 text-xs text-violet-700/80">
                      {feedbackList.length > 0
                        ? `Avg ${(
                            feedbackList.reduce((acc, f) => acc + f.rating, 0) /
                            feedbackList.length
                          ).toFixed(1)} ★ rating`
                        : "Waiting for Kanmani's note"}
                    </p>
                  </div>
                </section>

                {/* Recent / Page-by-Page Visual Directory */}
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-sm tracking-[0.18em] text-neutral-900 uppercase">
                        All Website Pages — Images, Solar Planets & Matter
                      </h2>
                      <p className="mt-0.5 text-xs text-neutral-500">
                        Inspect every page including the 2027 inside matter and images.
                      </p>
                    </div>
                    <Link
                      href="/admin/site"
                      className="inline-flex items-center gap-1.5 rounded border border-neutral-900 bg-neutral-900 px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-white uppercase hover:bg-neutral-800"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Open Full Admin 2027 Site
                    </Link>
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    {/* Page 1: /welcome */}
                    {(!normalizedQuery ||
                      `welcome sun ${draft.welcome.greeting} ${draft.welcome.subtitle}`
                        .toLowerCase()
                        .includes(normalizedQuery)) && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-5">
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-700 uppercase">
                            Page 1 · /welcome · ☀️ Sun
                          </span>
                          <button
                            type="button"
                            onClick={() => setTab("content")}
                            className="cursor-pointer text-xs font-medium text-neutral-700 underline hover:text-neutral-950"
                          >
                            Edit Matter
                          </button>
                        </div>
                        <h3 className="mt-3 font-poetic text-xl font-semibold text-neutral-900">
                          {draft.welcome.greeting}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                          {draft.welcome.subtitle}
                        </p>
                        <p className="mt-2 text-[11px] text-neutral-500">
                          CTA Button: <strong className="text-neutral-800">{draft.welcome.ctaLabel}</strong>
                        </p>
                      </div>
                    )}

                    {/* Page 2: /2026 */}
                    {(!normalizedQuery ||
                      `2026 venus ${draft.story2026.title} ${draft.story2026.storyText}`
                        .toLowerCase()
                        .includes(normalizedQuery)) && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-5">
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-700 uppercase">
                            Page 2 · /2026 · 🌕 Venus
                          </span>
                          <button
                            type="button"
                            onClick={() => setTab("timeline")}
                            className="cursor-pointer text-xs font-medium text-neutral-700 underline hover:text-neutral-950"
                          >
                            Edit Dates & Matter ({milestones.length})
                          </button>
                        </div>
                        <h3 className="mt-3 font-poetic text-xl font-semibold text-neutral-900">
                          {draft.story2026.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                          {draft.story2026.storyText}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {milestones.map((ms) => (
                            <div
                              key={ms.id}
                              className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[11px]"
                            >
                              {ms.mediaUrl && ms.mediaType === "image" && (
                                <img
                                  src={ms.mediaUrl}
                                  alt={ms.title}
                                  className="h-6 w-6 rounded object-cover"
                                />
                              )}
                              <span className="font-medium text-neutral-800">{ms.date}</span>
                              <span className="text-neutral-600">{ms.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Page 3: /memories */}
                    {(!normalizedQuery ||
                      `memories gallery earth ${draft.memoriesPage.title} ${memories
                        .map((m) => `${m.title} ${m.caption}`)
                        .join(" ")}`
                        .toLowerCase()
                        .includes(normalizedQuery)) && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-5">
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-700 uppercase">
                            Page 3 · /memories · 🌍 Earth & Moon
                          </span>
                          <button
                            type="button"
                            onClick={() => setTab("media")}
                            className="cursor-pointer text-xs font-medium text-neutral-700 underline hover:text-neutral-950"
                          >
                            Manage Gallery ({memories.length})
                          </button>
                        </div>
                        <h3 className="mt-3 font-poetic text-xl font-semibold text-neutral-900">
                          {draft.memoriesPage.title}
                        </h3>
                        <p className="mt-1 text-xs text-neutral-600">
                          {draft.memoriesPage.subtitle}
                        </p>
                        {memories.length === 0 ? (
                          <p className="mt-3 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-3 text-xs text-neutral-500">
                            No personal photos uploaded yet (showing 3 sample placeholders). Click Manage Gallery to upload your photos.
                          </p>
                        ) : (
                          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                            {memories.map((m) => (
                              <div
                                key={m.id}
                                className="overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 p-1.5"
                              >
                                <div className="relative aspect-square overflow-hidden rounded bg-neutral-200">
                                  {m.mediaType === "video" ? (
                                    <video
                                      src={m.mediaUrl}
                                      muted
                                      preload="metadata"
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <img
                                      src={m.mediaUrl}
                                      alt={m.title}
                                      className={`h-full w-full object-cover ${
                                        m.isHidden ? "opacity-40 grayscale" : ""
                                      }`}
                                    />
                                  )}
                                  {m.isHidden && (
                                    <span className="absolute left-1 top-1 rounded bg-neutral-900 px-1.5 py-0.5 text-[9px] text-white uppercase">
                                      Hidden
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 truncate text-[11px] font-medium text-neutral-900">
                                  {m.title}
                                </p>
                                <p className="truncate text-[10px] text-neutral-500">
                                  {m.caption || m.date}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Page 4: /my-words */}
                    {(!normalizedQuery ||
                      `words mars ${draft.myWords.title} ${draft.myWords.messages
                        .map((m) => m.text)
                        .join(" ")}`
                        .toLowerCase()
                        .includes(normalizedQuery)) && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-5">
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-700 uppercase">
                            Page 4 · /my-words · 🔴 Mars
                          </span>
                          <button
                            type="button"
                            onClick={() => setTab("content")}
                            className="cursor-pointer text-xs font-medium text-neutral-700 underline hover:text-neutral-950"
                          >
                            Edit Paragraphs ({draft.myWords.messages.length})
                          </button>
                        </div>
                        <h3 className="mt-3 font-poetic text-xl font-semibold text-neutral-900">
                          {draft.myWords.title}
                        </h3>
                        <div className="mt-3 max-h-44 space-y-1.5 overflow-y-auto pr-1 text-xs text-neutral-700">
                          {draft.myWords.messages.map((msg, i) => (
                            <p
                              key={msg.id}
                              className="rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-1.5"
                            >
                              <strong className="text-neutral-900">#{i + 1}:</strong> {msg.text}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Page 5: /countdown */}
                    {(!normalizedQuery ||
                      `countdown jupiter ${draft.countdownPage.title} ${draft.countdownPage.poeticMessage}`
                        .toLowerCase()
                        .includes(normalizedQuery)) && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-700 uppercase">
                            Page 5 · /countdown · 🪐 Jupiter
                          </span>
                          <button
                            type="button"
                            onClick={() => setTab("celebration")}
                            className="cursor-pointer text-xs font-medium text-neutral-700 underline hover:text-neutral-950"
                          >
                            Edit Target Time & Settings
                          </button>
                        </div>
                        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                          <div>
                            <p className="font-semibold text-neutral-900">
                              {draft.countdownPage.title}
                            </p>
                            <p className="mt-1 text-neutral-600">
                              {draft.countdownPage.poeticMessage}
                            </p>
                          </div>
                          <div className="space-y-1 text-neutral-600">
                            <p>
                              Target Midnight:{" "}
                              <strong className="text-neutral-900">
                                {draft.celebration.targetIso}
                              </strong>
                            </p>
                            <p>
                              Timezone:{" "}
                              <strong className="text-neutral-900">
                                {draft.celebration.timezone}
                              </strong>
                            </p>
                            <p className="text-neutral-500">
                              Unlocks /celebration automatically when countdown hits zero.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Page 6: /celebration — Full 2027 Inside Reveal */}
                    {(!normalizedQuery ||
                      `2027 celebration saturn ${draft.celebration.greeting} ${draft.celebration.blessing} ${draft.celebration.personalMessage} ${(
                        draft.celebration.wishes2027 ?? []
                      ).join(" ")}`
                        .toLowerCase()
                        .includes(normalizedQuery)) && (
                      <div className="rounded-xl border border-neutral-200 bg-white p-5 lg:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                          <span className="text-[11px] font-semibold tracking-[0.15em] text-neutral-900 uppercase">
                            Page 6 · /celebration (2027 Reveal) · 🪐 Saturn + 3D Lanterns
                          </span>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => togglePreview(true, "/celebration?adminView=1")}
                              className="cursor-pointer rounded bg-neutral-900 px-3 py-1 text-[11px] font-medium text-white uppercase hover:bg-neutral-800"
                            >
                              Preview Live 2027 ↗
                            </button>
                            <Link
                              href="/admin/site"
                              className="rounded border border-neutral-300 bg-neutral-50 px-3 py-1 text-[11px] font-medium text-neutral-800 uppercase hover:border-neutral-900"
                            >
                              Admin Full Site
                            </Link>
                            <button
                              type="button"
                              onClick={() => setTab("celebration")}
                              className="cursor-pointer text-xs font-medium text-neutral-700 underline hover:text-neutral-950"
                            >
                              Edit 2027 Content
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 grid gap-4 md:grid-cols-2">
                          <div className="space-y-3 rounded-lg border border-neutral-100 bg-neutral-50 p-4 text-xs">
                            <div>
                              <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                                Main 2027 Greeting
                              </p>
                              <p className="mt-0.5 font-display text-lg text-neutral-900">
                                {draft.celebration.greeting}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                                Blessing For Kanmani
                              </p>
                              <p className="mt-0.5 leading-relaxed text-neutral-700">
                                {draft.celebration.blessing}
                              </p>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                                Personal 2027 Note
                              </p>
                              <p className="mt-0.5 leading-relaxed text-neutral-700">
                                {draft.celebration.personalMessage}
                              </p>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-neutral-700">
                              <span className="rounded border border-neutral-200 bg-white px-2 py-0.5">
                                3D Lanterns: {draft.celebration.lanternCount} ({draft.celebration.lanternSpeed})
                              </span>
                              <span className="rounded border border-neutral-200 bg-white px-2 py-0.5">
                                Fireworks: {draft.celebration.fireworksIntensity} + Real Sound
                              </span>
                            </div>
                          </div>

                          <div className="space-y-3 rounded-lg border border-neutral-100 bg-neutral-50 p-4 text-xs">
                            <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                              All 2027 Wishes Inside Page ({(draft.celebration.wishes2027 ?? []).length})
                            </p>
                            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                              {(draft.celebration.wishes2027 ?? []).map((wish, idx) => (
                                <p
                                  key={idx}
                                  className="rounded border border-neutral-200 bg-white px-2.5 py-1.5 text-neutral-700"
                                >
                                  <strong className="text-neutral-900">#{idx + 1}:</strong> {wish}
                                </p>
                              ))}
                            </div>

                            <div>
                              <p className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                                Images Shown Inside /celebration
                              </p>
                              <div className="mt-2 grid grid-cols-3 gap-2">
                                {(memories.filter((m) => !m.isHidden && m.mediaType === "image")
                                  .length > 0
                                  ? memories
                                      .filter((m) => !m.isHidden && m.mediaType === "image")
                                      .slice(0, 3)
                                      .map((m) => ({
                                        id: m.id,
                                        src: m.mediaUrl,
                                        label: m.title,
                                      }))
                                  : [
                                      {
                                        id: "c1",
                                        src: "/samples/celebration-coffee.svg",
                                        label: "Coffee Date",
                                      },
                                      {
                                        id: "c2",
                                        src: "/samples/celebration-lanterns.svg",
                                        label: "Sky Lanterns",
                                      },
                                      {
                                        id: "c3",
                                        src: "/samples/celebration-2027.svg",
                                        label: "Our 2027",
                                      },
                                    ]
                                ).map((img) => (
                                  <div
                                    key={img.id}
                                    className="overflow-hidden rounded border border-neutral-200 bg-white p-1"
                                  >
                                    <img
                                      src={img.src}
                                      alt={img.label}
                                      className="aspect-[3/2] w-full rounded object-cover"
                                    />
                                    <p className="mt-1 truncate text-[10px] text-neutral-700">
                                      {img.label}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {tab === "content" && (
              <AdminContentModule draft={draft} onChangeDraft={setDraft} />
            )}

            {tab === "media" && (
              <AdminMediaModule
                albums={albums}
                memories={memories}
                content={draft}
                onToggleSamples={async (show) => {
                  const next: SiteContent = {
                    ...draft,
                    memoriesPage: { ...draft.memoriesPage, showSamplePlaceholders: show },
                  };
                  setDraft(next);
                  await saveContent(true, next);
                }}
                onRefresh={refreshAll}
                onNotify={notify}
              />
            )}

            {tab === "timeline" && (
              <AdminTimelineModule
                milestones={milestones}
                onRefresh={refreshAll}
                onNotify={notify}
              />
            )}

            {tab === "music" && (
              <AdminMusicModule
                tracks={tracks}
                content={draft}
                onUpdateMusicSettings={async (patch) => {
                  const next: SiteContent = {
                    ...draft,
                    music: { ...draft.music, ...patch },
                  };
                  setDraft(next);
                  await saveContent(true, next);
                }}
                onRefresh={refreshAll}
                onNotify={notify}
              />
            )}

            {tab === "celebration" && (
              <AdminCelebrationModule draft={draft} onChangeDraft={setDraft} />
            )}

            {tab === "feedback" && (
              <section className="space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                  <div>
                    <h2 className="font-display text-sm tracking-wider text-neutral-900 uppercase">
                      Kanmani&apos;s Feedback & Star Ratings
                    </h2>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Messages and ratings submitted on /celebration appear here immediately.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-medium text-amber-900">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                    <span>
                      {feedbackList.length} response{feedbackList.length === 1 ? "" : "s"}
                      {feedbackList.length > 0 &&
                        ` · Avg ${(
                          feedbackList.reduce((acc, f) => acc + f.rating, 0) /
                          feedbackList.length
                        ).toFixed(1)} / 5`}
                    </span>
                  </div>
                </div>

                {feedbackList.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-10 text-center text-xs text-neutral-500">
                    No feedback or ratings submitted yet. Once Kanmani submits the form on /celebration, it will show up here.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {feedbackList.map((fb) => (
                      <div
                        key={fb.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:flex-row sm:items-start"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-semibold text-sm text-neutral-900">
                              {fb.authorName}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3.5 w-3.5 ${
                                    s <= fb.rating
                                      ? "fill-amber-400 text-amber-500"
                                      : "text-neutral-300"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-neutral-500">
                              {formatDeterministicTimestamp(fb.createdAt)} IST
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-neutral-800">
                            {fb.message.startsWith("VOICE_NOTE::") ? (
                              <span className="inline-flex w-full flex-col gap-2">
                                <span className="inline-block w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-800 uppercase">
                                  Recorded Voice Note
                                </span>
                                <audio
                                  controls
                                  src={fb.message.slice("VOICE_NOTE::".length)}
                                  className="h-9 w-full max-w-sm"
                                />
                              </span>
                            ) : fb.message.startsWith("TIME_CAPSULE::") ? (
                              (() => {
                                const rest = fb.message.slice("TIME_CAPSULE::".length);
                                const sep = rest.indexOf("::");
                                const unlockIso = sep !== -1 ? rest.slice(0, sep) : "";
                                const secret = sep !== -1 ? rest.slice(sep + 2) : rest;
                                return (
                                  <span className="inline-flex flex-col gap-1.5">
                                    <span className="inline-block w-fit rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-800 uppercase">
                                      Time Capsule · Unlocks{" "}
                                      {unlockIso ? new Date(unlockIso).toLocaleString() : "2027"}
                                    </span>
                                    <span>{secret}</span>
                                  </span>
                                );
                              })()
                            ) : (
                              fb.message
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch(
                              `/api/admin/feedback?id=${encodeURIComponent(fb.id)}`,
                              { method: "DELETE" }
                            );
                            if (res.ok) {
                              notify("Feedback deleted.");
                              await refreshAll();
                            } else {
                              notify("Failed to delete feedback.", true);
                            }
                          }}
                          className="self-start cursor-pointer rounded border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
                          title="Delete feedback"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {tab === "settings" && (
              <AdminWebsiteSettingsModule
                draft={draft}
                onChangeDraft={setDraft}
                onSaveDraft={() => saveContent(false)}
                onPublish={publishExistingDraft}
                onTogglePreview={(enable) => togglePreview(enable, "/welcome")}
                previewEnabled={previewEnabled}
                onNotify={notify}
              />
            )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
