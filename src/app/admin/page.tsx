import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type { AdminTab } from "@/components/admin/AdminTypes";
import { getAdminSession, isPreviewEnabled } from "@/lib/server/auth";
import {
  getAdminStats,
  getSiteDocument,
  listAlbums,
  listFeedbackEntries,
  listMemories,
  listMilestones,
  listMusicTracks,
} from "@/lib/server/store";

export const dynamic = "force-dynamic";

const VALID_TABS: AdminTab[] = [
  "overview",
  "content",
  "page-welcome",
  "page-2026",
  "page-memories",
  "page-my-words",
  "page-countdown",
  "page-promise",
  "media",
  "timeline",
  "music",
  "celebration",
  "feedback",
  "settings",
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const resolvedSearch = await searchParams;
  const initialTab: AdminTab = VALID_TABS.includes(resolvedSearch.tab as AdminTab)
    ? (resolvedSearch.tab as AdminTab)
    : "overview";

  const [doc, stats, albums, memories, milestones, tracks, feedback, previewEnabled] =
    await Promise.all([
      getSiteDocument(),
      getAdminStats(),
      listAlbums(),
      listMemories(),
      listMilestones(),
      listMusicTracks(),
      listFeedbackEntries(),
      isPreviewEnabled(),
    ]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialTab={initialTab}
      initialDoc={doc}
      initialStats={stats}
      initialAlbums={albums}
      initialMemories={memories}
      initialMilestones={milestones}
      initialTracks={tracks}
      initialFeedback={feedback}
      initialPreviewEnabled={previewEnabled}
    />
  );
}
