import { NextResponse } from "next/server";
import { isPreviewEnabled, requireAdminSession } from "@/lib/server/auth";
import {
  getAdminStats,
  getSiteDocument,
  listAlbums,
  listFeedbackEntries,
  listMemories,
  listMilestones,
  listMusicTracks,
} from "@/lib/server/store";

export async function GET() {
  try {
    await requireAdminSession();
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
    return NextResponse.json({
      doc,
      stats,
      albums,
      memories,
      milestones,
      tracks,
      feedback,
      previewEnabled,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Admin overview error:", err);
    return NextResponse.json({ error: "Failed to load admin overview." }, { status: 500 });
  }
}
