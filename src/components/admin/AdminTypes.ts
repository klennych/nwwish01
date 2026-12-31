import type {
  AdminStats,
  Album,
  FeedbackEntry,
  MemoryItem,
  MusicTrack,
  SiteDocument,
  TimelineMilestone,
} from "@/lib/types";

export type AdminTab =
  | "overview"
  | "content"
  | "page-welcome"
  | "page-2026"
  | "page-memories"
  | "page-my-words"
  | "page-countdown"
  | "page-promise"
  | "media"
  | "timeline"
  | "music"
  | "celebration"
  | "feedback"
  | "settings";

export interface AdminDashboardData {
  doc: SiteDocument;
  stats: AdminStats;
  albums: Album[];
  memories: MemoryItem[];
  milestones: TimelineMilestone[];
  tracks: MusicTrack[];
  feedback: FeedbackEntry[];
  previewEnabled: boolean;
}
