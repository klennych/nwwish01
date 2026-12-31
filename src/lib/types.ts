export type ThemePreset = "midnight-gold" | "royal-sapphire" | "obsidian-champagne";
export type AnimationLevel = "cinematic" | "balanced" | "reduced";
export type FireworksIntensity = "gentle" | "grand" | "spectacular";
export type LanternSpeed = "slow" | "serene" | "lively";

export interface TextStyleConfig {
  fontFamily: "serif" | "cinzel" | "sans";
  alignment: "center" | "left";
  glowIntensity: "subtle" | "radiant" | "intense";
  scale: "compact" | "standard" | "grand";
}

export interface WordMessage {
  id: string;
  text: string;
  note?: string;
  sortOrder: number;
}

export interface CelebrationStory {
  id: string;
  chapterTag: string;
  title: string;
  body: string;
  moodEmoji: string;
}

export interface CelebrationBucketItem {
  id: string;
  title: string;
  subtitle: string;
  seasonTag: string;
  emoji: string;
}

export interface CelebrationPromise {
  id: string;
  frontTitle: string;
  backMessage: string;
  emoji: string;
}

export interface PageVisibility {
  welcome: boolean;
  year2026: boolean;
  memories: boolean;
  myWords: boolean;
  countdown: boolean;
  celebration: boolean;
  surprise: boolean;
  promise: boolean;
  voiceNote: boolean;
  openWhen: boolean;
  timeCapsule: boolean;
  signature: boolean;
  feedback: boolean;
}

export interface PromisePageContent {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  jesusProverbTitle: string;
  jesusProverbText: string;
  jesusProverbCaption: string;
  jesusProverbImageUrl: string | null;
  voiceNoteUrl?: string | null;
  nextDateClueTitle?: string;
  nextDateClueText?: string;
  nextDateClueHint?: string;
}

export interface SiteContent {
  welcome: {
    greeting: string;
    subtitle: string;
    ctaLabel: string;
    style: TextStyleConfig;
  };
  story2026: {
    title: string;
    subtitle: string;
    storyText: string;
    lastSundayTitle: string;
    lastSundayNote: string;
    finalDayTitle: string;
    finalMorningNote: string;
    finalEveningNote: string;
    style: TextStyleConfig;
  };
  memoriesPage: {
    title: string;
    subtitle: string;
    showSamplePlaceholders: boolean;
    style: TextStyleConfig;
  };
  myWords: {
    title: string;
    subtitle: string;
    messages: WordMessage[];
    handwrittenLetter: {
      salutation: string;
      body: string;
      signature: string;
    };
    style: TextStyleConfig;
  };
  countdownPage: {
    title: string;
    subtitle: string;
    poeticMessage: string;
    style: TextStyleConfig;
  };
  celebration: {
    greeting: string;
    blessing: string;
    personalMessage: string;
    wishes2027: string[];
    stories2027?: CelebrationStory[];
    bucketList2027?: CelebrationBucketItem[];
    promises2027?: CelebrationPromise[];
    celebrationVideoUrl?: string | null;
    replayLabel: string;
    fireworksIntensity: FireworksIntensity;
    lanternCount: number;
    lanternSpeed: LanternSpeed;
    targetIso: string;
    timezone: string;
    style: TextStyleConfig;
  };
  promisePage?: PromisePageContent;
  music: {
    enabled: boolean;
    defaultVolume: number;
    defaultTrackId: string | null;
  };
  website: {
    websiteTitle: string;
    theme: ThemePreset;
    animationLevel: AnimationLevel;
    pageVisibility?: PageVisibility;
  };
}

export interface SiteDocument {
  published: SiteContent;
  draft: SiteContent;
  hasUnpublishedChanges: boolean;
  lastUpdatedAt: string;
  publishedAt: string;
}

export interface Album {
  id: string;
  name: string;
  description: string;
  coverMediaId: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface MemoryItem {
  id: string;
  albumId: string | null;
  title: string;
  caption: string;
  date: string; // YYYY-MM-DD
  mediaType: "image" | "video";
  mediaUrl: string;
  mimeType: string;
  fileSize: number;
  sortOrder: number;
  isHidden?: boolean;
  isSample?: boolean;
  createdAt: string;
}

export interface TimelineMilestone {
  id: string;
  date: string; // YYYY-MM-DD
  monthIndex: number; // 0-11
  title: string;
  description: string;
  tag: string;
  highlightType: "standard" | "last-sunday" | "final-day";
  mediaUrl?: string | null;
  mediaType?: "image" | "video" | null;
  sortOrder: number;
  createdAt: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  mimeType: string;
  fileSize: number;
  isDefault: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalMemories: number;
  photoCount: number;
  videoCount: number;
  totalMilestones: number;
  totalAlbums: number;
  totalTracks: number;
  totalFeedback: number;
  lastUpdatedAt: string;
  publishedAt: string;
  hasUnpublishedChanges: boolean;
  backendMode: "firebase" | "sqlite";
}

export interface FeedbackEntry {
  id: string;
  authorName: string;
  rating: number;
  message: string;
  createdAt: string;
}

export interface FullSiteBundle {
  content: SiteContent;
  isPreview: boolean;
  hasUnpublishedChanges: boolean;
  lastUpdatedAt: string;
  publishedAt: string;
  albums: Album[];
  memories: MemoryItem[];
  milestones: TimelineMilestone[];
  tracks: MusicTrack[];
}
