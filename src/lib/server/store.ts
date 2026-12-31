import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_ALBUMS,
  DEFAULT_LOCAL_MEMORIES,
  DEFAULT_MILESTONES,
  DEFAULT_SITE_CONTENT,
  SAMPLE_PLACEHOLDER_MEMORIES,
} from "../defaults";
import type {
  AdminStats,
  Album,
  FeedbackEntry,
  FullSiteBundle,
  MemoryItem,
  MusicTrack,
  SiteContent,
  SiteDocument,
  TimelineMilestone,
} from "../types";
import { hashPassword, verifyPassword } from "./auth";
import { getFirebaseAdmin, isFirebaseConfigured } from "./firebase";
import {
  isImageKitConfigured,
  uploadToImageKit,
  type UploadTabFolder,
} from "./imagekit";

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "nwwish-data")
  : path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = path.join(DATA_DIR, "nwwish.db");

let sqliteDb: DatabaseSync | null = null;
let sqliteUnavailable = false;
let initialized = false;

function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function mergeWithDefaults(partial: Partial<SiteContent> | null | undefined): SiteContent {
  const base = deepClone(DEFAULT_SITE_CONTENT);
  if (!partial) return base;
  return {
    welcome: { ...base.welcome, ...(partial.welcome ?? {}), style: { ...base.welcome.style, ...(partial.welcome?.style ?? {}) } },
    story2026: { ...base.story2026, ...(partial.story2026 ?? {}), style: { ...base.story2026.style, ...(partial.story2026?.style ?? {}) } },
    memoriesPage: { ...base.memoriesPage, ...(partial.memoriesPage ?? {}), style: { ...base.memoriesPage.style, ...(partial.memoriesPage?.style ?? {}) } },
    myWords: {
      ...base.myWords,
      ...(partial.myWords ?? {}),
      messages: Array.isArray(partial.myWords?.messages) ? partial.myWords.messages : base.myWords.messages,
      handwrittenLetter: { ...base.myWords.handwrittenLetter, ...(partial.myWords?.handwrittenLetter ?? {}) },
      style: { ...base.myWords.style, ...(partial.myWords?.style ?? {}) },
    },
    countdownPage: { ...base.countdownPage, ...(partial.countdownPage ?? {}), style: { ...base.countdownPage.style, ...(partial.countdownPage?.style ?? {}) } },
    celebration: {
      ...base.celebration,
      ...(partial.celebration ?? {}),
      wishes2027: Array.isArray(partial.celebration?.wishes2027)
        ? partial.celebration.wishes2027
        : base.celebration.wishes2027,
      stories2027:
        Array.isArray(partial.celebration?.stories2027) && partial.celebration.stories2027.length > 0
          ? partial.celebration.stories2027
          : base.celebration.stories2027,
      bucketList2027:
        Array.isArray(partial.celebration?.bucketList2027) && partial.celebration.bucketList2027.length > 0
          ? partial.celebration.bucketList2027
          : base.celebration.bucketList2027,
      promises2027:
        Array.isArray(partial.celebration?.promises2027) && partial.celebration.promises2027.length > 0
          ? partial.celebration.promises2027
          : base.celebration.promises2027,
      style: { ...base.celebration.style, ...(partial.celebration?.style ?? {}) },
    },
    music: { ...base.music, ...(partial.music ?? {}) },
    website: { ...base.website, ...(partial.website ?? {}) },
  };
}

function getSqliteOrNull(): DatabaseSync | null {
  if (sqliteUnavailable) return null;
  if (sqliteDb) return sqliteDb;

  try {
    const sqliteMod = (
      process as unknown as {
        getBuiltinModule?: (id: string) => { DatabaseSync?: new (p: string) => DatabaseSync };
      }
    ).getBuiltinModule?.("node:sqlite");

    if (!sqliteMod?.DatabaseSync) {
      sqliteUnavailable = true;
      return null;
    }

    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

    sqliteDb = new sqliteMod.DatabaseSync(DB_PATH);
    sqliteDb.exec(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS admin_users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_config (
        id TEXT PRIMARY KEY,
        published_json TEXT NOT NULL,
        draft_json TEXT NOT NULL,
        has_unpublished INTEGER NOT NULL DEFAULT 0,
        last_updated_at TEXT NOT NULL,
        published_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS albums (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        cover_media_id TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS memories (
        id TEXT PRIMARY KEY,
        album_id TEXT,
        title TEXT NOT NULL,
        caption TEXT NOT NULL DEFAULT '',
        date TEXT NOT NULL,
        media_type TEXT NOT NULL,
        media_url TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        file_size INTEGER NOT NULL DEFAULT 0,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_hidden INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS milestones (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        month_index INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        tag TEXT NOT NULL DEFAULT '',
        highlight_type TEXT NOT NULL DEFAULT 'standard',
        media_url TEXT,
        media_type TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS music_tracks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        artist TEXT NOT NULL DEFAULT '',
        url TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        file_size INTEGER NOT NULL DEFAULT 0,
        is_default INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS feedback (
        id TEXT PRIMARY KEY,
        author_name TEXT NOT NULL,
        rating INTEGER NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    if (!initialized) {
      initialized = true;
      try {
        sqliteDb.exec("ALTER TABLE memories ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 0");
      } catch {
        // Column already exists
      }
      seedSqliteIfEmpty(sqliteDb);
    }
    return sqliteDb;
  } catch (err) {
    console.warn("SQLite unavailable, using fallback:", err);
    sqliteUnavailable = true;
    sqliteDb = null;
    return null;
  }
}

function getSqlite(): DatabaseSync {
  const db = getSqliteOrNull();
  if (!db) {
    throw new Error("SQLite is unavailable in this runtime; configure Firebase Admin env vars.");
  }
  return db;
}

function seedSqliteIfEmpty(db: DatabaseSync) {
  const now = new Date().toISOString();

  // Seed or sync admin user from server env
  const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD || "";
  const adminRows = db.prepare("SELECT id, email FROM admin_users").all() as Array<{
    id: string;
    email: string;
  }>;

  if (adminRows.length === 0) {
    const email = envEmail || "baby";
    const password = envPassword || "1234";
    db.prepare(
      "INSERT INTO admin_users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)"
    ).run(crypto.randomUUID(), email, hashPassword(password), now);
  } else if (
    envEmail &&
    envPassword &&
    adminRows.length === 1 &&
    adminRows[0].email === "admin@kanmani2027.local" &&
    envEmail !== "admin@kanmani2027.local"
  ) {
    db.prepare("UPDATE admin_users SET email = ?, password_hash = ? WHERE id = ?").run(
      envEmail,
      hashPassword(envPassword),
      adminRows[0].id
    );
  }

  const configRow = db.prepare("SELECT published_json FROM site_config WHERE id = 'main'").get() as
    | { published_json: string }
    | undefined;
  if (!configRow) {
    const json = JSON.stringify(DEFAULT_SITE_CONTENT);
    db.prepare(
      "INSERT INTO site_config (id, published_json, draft_json, has_unpublished, last_updated_at, published_at) VALUES (?, ?, ?, 0, ?, ?)"
    ).run("main", json, json, now, now);
  } else {
    try {
      const parsed = JSON.parse(configRow.published_json) as Partial<SiteContent>;
      const firstMsg = parsed.myWords?.messages?.[0]?.text ?? "";
      if (
        firstMsg === "I want to always be with you." ||
        (parsed.welcome?.greeting === "Hey Kanmani..." && !firstMsg.includes("💛"))
      ) {
        const upgraded = mergeWithDefaults({
          ...parsed,
          welcome: DEFAULT_SITE_CONTENT.welcome,
          story2026: DEFAULT_SITE_CONTENT.story2026,
          memoriesPage: {
            ...DEFAULT_SITE_CONTENT.memoriesPage,
            showSamplePlaceholders:
              parsed.memoriesPage?.showSamplePlaceholders ??
              DEFAULT_SITE_CONTENT.memoriesPage.showSamplePlaceholders,
          },
          myWords: DEFAULT_SITE_CONTENT.myWords,
          countdownPage: DEFAULT_SITE_CONTENT.countdownPage,
          celebration: {
            ...DEFAULT_SITE_CONTENT.celebration,
            targetIso: parsed.celebration?.targetIso ?? DEFAULT_SITE_CONTENT.celebration.targetIso,
            timezone: parsed.celebration?.timezone ?? DEFAULT_SITE_CONTENT.celebration.timezone,
            celebrationVideoUrl:
              parsed.celebration?.celebrationVideoUrl ??
              DEFAULT_SITE_CONTENT.celebration.celebrationVideoUrl,
          },
        });
        const json = JSON.stringify(upgraded);
        db.prepare(
          "UPDATE site_config SET published_json = ?, draft_json = ?, last_updated_at = ? WHERE id = 'main'"
        ).run(json, json, now);
      }
    } catch {
      // ignore
    }
  }

  const albumCount = db.prepare("SELECT COUNT(*) as c FROM albums").get() as { c: number };
  if (albumCount.c === 0) {
    const insertAlbum = db.prepare(
      "INSERT INTO albums (id, name, description, cover_media_id, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    );
    for (const alb of DEFAULT_ALBUMS) {
      insertAlbum.run(alb.id, alb.name, alb.description, alb.coverMediaId, alb.sortOrder, alb.createdAt);
    }
  }

  const msCount = db.prepare("SELECT COUNT(*) as c FROM milestones").get() as { c: number };
  if (msCount.c === 0) {
    const insertMs = db.prepare(
      "INSERT INTO milestones (id, date, month_index, title, description, tag, highlight_type, media_url, media_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const ms of DEFAULT_MILESTONES) {
      insertMs.run(
        ms.id,
        ms.date,
        ms.monthIndex,
        ms.title,
        ms.description,
        ms.tag,
        ms.highlightType,
        ms.mediaUrl ?? null,
        ms.mediaType ?? null,
        ms.sortOrder,
        ms.createdAt
      );
    }
  } else {
    const janRow = db
      .prepare("SELECT title FROM milestones WHERE id = 'ms-jan-2026'")
      .get() as { title?: string } | undefined;
    if (janRow?.title === "The First Page of 2026") {
      const updMs = db.prepare(
        "UPDATE milestones SET title = ?, description = ?, tag = ? WHERE id = ?"
      );
      for (const ms of DEFAULT_MILESTONES) {
        updMs.run(ms.title, ms.description, ms.tag, ms.id);
      }
    }
  }

  const localCountRow = db
    .prepare("SELECT COUNT(*) as c FROM memories WHERE id LIKE 'local-%'")
    .get() as { c: number };
  const hasSeededLocalFlag = (() => {
    try {
      const row = db
        .prepare("SELECT published_json FROM site_config WHERE id = 'local_gallery_seeded_v1'")
        .get() as { published_json?: string } | undefined;
      return Boolean(row?.published_json);
    } catch {
      return false;
    }
  })();

  if (localCountRow.c === 0 && !hasSeededLocalFlag) {
    const insertMem = db.prepare(
      "INSERT OR IGNORE INTO memories (id, album_id, title, caption, date, media_type, media_url, mime_type, file_size, sort_order, is_hidden, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const m of DEFAULT_LOCAL_MEMORIES) {
      insertMem.run(
        m.id,
        m.albumId,
        m.title,
        m.caption,
        m.date,
        m.mediaType,
        m.mediaUrl,
        m.mimeType,
        m.fileSize,
        m.sortOrder,
        m.isHidden ? 1 : 0,
        m.createdAt
      );
    }
    try {
      db.prepare(
        "INSERT OR REPLACE INTO site_config (id, published_json, draft_json, has_unpublished_changes, last_updated_at, published_at) VALUES ('local_gallery_seeded_v1', '1', '1', 0, ?, ?)"
      ).run(now, now);
    } catch {
      // ignore
    }
  }
}

async function ensureFirebaseSeeded() {
  const fb = await getFirebaseAdmin();
  if (!fb) return;
  const now = new Date().toISOString();

  const pubRef = fb.db.collection("site_public").doc("content");
  const pubSnap = await pubRef.get();
  if (!pubSnap.exists) {
    await pubRef.set({
      content: DEFAULT_SITE_CONTENT,
      publishedAt: now,
    });
    await fb.db.collection("site_drafts").doc("content").set({
      content: DEFAULT_SITE_CONTENT,
      hasUnpublishedChanges: false,
      lastUpdatedAt: now,
    });
  }

  const adminSnap = await fb.db.collection("admin_users").limit(1).get();
  if (adminSnap.empty) {
    const email = (process.env.ADMIN_EMAIL || "baby").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "1234";
    const id = crypto.randomUUID();
    await fb.db.collection("admin_users").doc(id).set({
      id,
      email,
      passwordHash: hashPassword(password),
      createdAt: now,
    });
  }

  const albumSnap = await fb.db.collection("albums").limit(1).get();
  if (albumSnap.empty) {
    for (const alb of DEFAULT_ALBUMS) {
      await fb.db.collection("albums").doc(alb.id).set(alb);
    }
  }

  const msSnap = await fb.db.collection("milestones").limit(1).get();
  if (msSnap.empty) {
    for (const ms of DEFAULT_MILESTONES) {
      await fb.db.collection("milestones").doc(ms.id).set(ms);
    }
  }

  const localSeedDoc = await fb.db.collection("site_public").doc("local_gallery_seeded_v1").get();
  if (!localSeedDoc.exists) {
    for (const m of DEFAULT_LOCAL_MEMORIES) {
      const ref = fb.db.collection("memories").doc(m.id);
      const snap = await ref.get();
      if (!snap.exists) {
        await ref.set(m);
      }
    }
    await fb.db.collection("site_public").doc("local_gallery_seeded_v1").set({ seededAt: now });
  }
}

export async function verifyAdminCredentials(email: string, password: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const fb = await getFirebaseAdmin();

  if (fb) {
    await ensureFirebaseSeeded();
    const snap = await fb.db
      .collection("admin_users")
      .where("email", "==", normalized)
      .limit(1)
      .get();
    if (snap.empty) return false;
    const data = snap.docs[0].data() as { passwordHash: string };
    return verifyPassword(password, data.passwordHash);
  }

  const db = getSqliteOrNull();
  if (!db) {
    const fallbackEmail = (process.env.ADMIN_EMAIL || "baby").trim().toLowerCase();
    const fallbackPass = process.env.ADMIN_PASSWORD || "1234";
    return normalized === fallbackEmail && password === fallbackPass;
  }

  const row = db
    .prepare("SELECT password_hash FROM admin_users WHERE email = ?")
    .get(normalized) as { password_hash: string } | undefined;
  if (!row) return false;
  return verifyPassword(password, row.password_hash);
}

export async function updateAdminPassword(email: string, newPassword: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const newHash = hashPassword(newPassword);
  const fb = await getFirebaseAdmin();

  if (fb) {
    const snap = await fb.db
      .collection("admin_users")
      .where("email", "==", normalized)
      .limit(1)
      .get();
    if (!snap.empty) {
      await snap.docs[0].ref.update({ passwordHash: newHash });
    }
    return;
  }

  const db = getSqlite();
  db.prepare("UPDATE admin_users SET password_hash = ? WHERE email = ?").run(newHash, normalized);
}

export async function getSiteDocument(): Promise<SiteDocument> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    await ensureFirebaseSeeded();
    const [pubSnap, draftSnap] = await Promise.all([
      fb.db.collection("site_public").doc("content").get(),
      fb.db.collection("site_drafts").doc("content").get(),
    ]);
    const pubData = pubSnap.data() as { content: SiteContent; publishedAt: string } | undefined;
    const draftData = draftSnap.data() as
      | { content: SiteContent; hasUnpublishedChanges: boolean; lastUpdatedAt: string }
      | undefined;

    const published = mergeWithDefaults(pubData?.content);
    const draft = mergeWithDefaults(draftData?.content ?? published);
    return {
      published,
      draft,
      hasUnpublishedChanges: Boolean(draftData?.hasUnpublishedChanges),
      lastUpdatedAt: draftData?.lastUpdatedAt ?? pubData?.publishedAt ?? new Date().toISOString(),
      publishedAt: pubData?.publishedAt ?? new Date().toISOString(),
    };
  }

  const db = getSqlite();
  const row = db.prepare("SELECT * FROM site_config WHERE id = 'main'").get() as {
    published_json: string;
    draft_json: string;
    has_unpublished: number;
    last_updated_at: string;
    published_at: string;
  };
  return {
    published: mergeWithDefaults(JSON.parse(row.published_json) as Partial<SiteContent>),
    draft: mergeWithDefaults(JSON.parse(row.draft_json) as Partial<SiteContent>),
    hasUnpublishedChanges: row.has_unpublished === 1,
    lastUpdatedAt: row.last_updated_at,
    publishedAt: row.published_at,
  };
}

export async function saveDraftContent(
  content: SiteContent,
  publishImmediately = true
): Promise<SiteDocument> {
  const now = new Date().toISOString();
  const normalized = mergeWithDefaults(content);
  const fb = await getFirebaseAdmin();

  if (fb) {
    await ensureFirebaseSeeded();
    if (publishImmediately) {
      await Promise.all([
        fb.db.collection("site_public").doc("content").set({
          content: normalized,
          publishedAt: now,
        }),
        fb.db.collection("site_drafts").doc("content").set({
          content: normalized,
          hasUnpublishedChanges: false,
          lastUpdatedAt: now,
        }),
      ]);
    } else {
      await fb.db.collection("site_drafts").doc("content").set({
        content: normalized,
        hasUnpublishedChanges: true,
        lastUpdatedAt: now,
      });
    }
    return getSiteDocument();
  }

  const db = getSqlite();
  const json = JSON.stringify(normalized);
  if (publishImmediately) {
    db.prepare(
      "UPDATE site_config SET published_json = ?, draft_json = ?, has_unpublished = 0, last_updated_at = ?, published_at = ? WHERE id = 'main'"
    ).run(json, json, now, now);
  } else {
    db.prepare(
      "UPDATE site_config SET draft_json = ?, has_unpublished = 1, last_updated_at = ? WHERE id = 'main'"
    ).run(json, now);
  }
  return getSiteDocument();
}

export async function publishDraftChanges(): Promise<SiteDocument> {
  const now = new Date().toISOString();
  const doc = await getSiteDocument();
  const fb = await getFirebaseAdmin();

  if (fb) {
    await Promise.all([
      fb.db.collection("site_public").doc("content").set({
        content: doc.draft,
        publishedAt: now,
      }),
      fb.db.collection("site_drafts").doc("content").set({
        content: doc.draft,
        hasUnpublishedChanges: false,
        lastUpdatedAt: now,
      }),
    ]);
    return getSiteDocument();
  }

  const db = getSqlite();
  const json = JSON.stringify(doc.draft);
  db.prepare(
    "UPDATE site_config SET published_json = ?, has_unpublished = 0, last_updated_at = ?, published_at = ? WHERE id = 'main'"
  ).run(json, now, now);
  return getSiteDocument();
}

export async function listAlbums(): Promise<Album[]> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    await ensureFirebaseSeeded();
    const snap = await fb.db.collection("albums").orderBy("sortOrder", "asc").get();
    return snap.docs.map((d) => d.data() as Album);
  }

  const db = getSqlite();
  const rows = db
    .prepare("SELECT * FROM albums ORDER BY sort_order ASC, created_at ASC")
    .all() as Array<{
    id: string;
    name: string;
    description: string;
    cover_media_id: string | null;
    sort_order: number;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    coverMediaId: r.cover_media_id,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
  }));
}

export async function createAlbum(input: { name: string; description: string }): Promise<Album> {
  const now = new Date().toISOString();
  const existing = await listAlbums();
  const album: Album = {
    id: `alb-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    description: input.description.trim(),
    coverMediaId: null,
    sortOrder: existing.length,
    createdAt: now,
  };

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("albums").doc(album.id).set(album);
    return album;
  }

  const db = getSqlite();
  db.prepare(
    "INSERT INTO albums (id, name, description, cover_media_id, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(album.id, album.name, album.description, album.coverMediaId, album.sortOrder, album.createdAt);
  touchUpdatedAt();
  return album;
}

export async function deleteAlbum(id: string): Promise<void> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("albums").doc(id).delete();
    const memSnap = await fb.db.collection("memories").where("albumId", "==", id).get();
    for (const d of memSnap.docs) {
      await d.ref.update({ albumId: null });
    }
    return;
  }

  const db = getSqlite();
  db.prepare("UPDATE memories SET album_id = NULL WHERE album_id = ?").run(id);
  db.prepare("DELETE FROM albums WHERE id = ?").run(id);
  touchUpdatedAt();
}

const GALLERY_MEDIA_EXTS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".mp4",
  ".webm",
  ".mov",
]);

function inferDateFromFilename(filename: string): string {
  const m = filename.match(/(20\d{2})(\d{2})(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return "2026-12-31";
}

function formatTitleFromFilename(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  return base || "2026 Memory";
}

async function syncPublicGalleryToDb(): Promise<void> {
  const galleryDir = path.join(process.cwd(), "public", "gallery");
  if (!fs.existsSync(galleryDir)) return;

  const files = fs
    .readdirSync(galleryDir)
    .filter((f) => GALLERY_MEDIA_EXTS.has(path.extname(f).toLowerCase()));
  if (files.length === 0) return;

  const now = new Date().toISOString();
  const fb = await getFirebaseAdmin();

  if (fb) {
    const syncDocRef = fb.db.collection("site_public").doc("synced_gallery_files");
    const syncSnap = await syncDocRef.get();
    const syncedSet = new Set<string>(
      Array.isArray(syncSnap.data()?.files) ? (syncSnap.data()!.files as string[]) : []
    );
    const existingSnap = await fb.db.collection("memories").get();
    const existingUrls = new Set<string>(
      existingSnap.docs.map((d) => (d.data() as MemoryItem).mediaUrl)
    );
    let nextOrder = existingSnap.size;
    let addedAny = false;

    for (const filename of files) {
      const mediaUrl = `/gallery/${filename}`;
      if (syncedSet.has(filename)) continue;
      syncedSet.add(filename);
      addedAny = true;
      if (existingUrls.has(mediaUrl)) continue;

      const ext = path.extname(filename).toLowerCase();
      const isVideo = ext === ".mp4" || ext === ".webm" || ext === ".mov";
      const stat = fs.statSync(path.join(galleryDir, filename));
      const item: MemoryItem = {
        id: `local-${crypto.createHash("md5").update(filename).digest("hex").slice(0, 10)}`,
        albumId: "alb-2026-archive",
        title: formatTitleFromFilename(filename),
        caption: "Added from local gallery archive. 💛",
        date: inferDateFromFilename(filename),
        mediaType: isVideo ? "video" : "image",
        mediaUrl,
        mimeType: isVideo ? `video/${ext.slice(1)}` : `image/${ext === ".jpg" ? "jpeg" : ext.slice(1)}`,
        fileSize: stat.size,
        sortOrder: nextOrder++,
        isHidden: false,
        isSample: false,
        createdAt: now,
      };
      await fb.db.collection("memories").doc(item.id).set(item);
    }

    if (addedAny) {
      await syncDocRef.set({ files: Array.from(syncedSet), updatedAt: now });
    }
    return;
  }

  const db = getSqlite();
  let syncedList: string[] = [];
  try {
    const row = db
      .prepare("SELECT published_json FROM site_config WHERE id = 'synced_gallery_files'")
      .get() as { published_json?: string } | undefined;
    if (row?.published_json) syncedList = JSON.parse(row.published_json) as string[];
  } catch {
    syncedList = [];
  }
  const syncedSet = new Set<string>(syncedList);
  const existingRows = db.prepare("SELECT media_url FROM memories").all() as Array<{ media_url: string }>;
  const existingUrls = new Set(existingRows.map((r) => r.media_url));
  let nextOrder = existingRows.length;
  let addedAny = false;

  const insertMem = db.prepare(
    "INSERT OR IGNORE INTO memories (id, album_id, title, caption, date, media_type, media_url, mime_type, file_size, sort_order, is_hidden, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );

  for (const filename of files) {
    const mediaUrl = `/gallery/${filename}`;
    if (syncedSet.has(filename)) continue;
    syncedSet.add(filename);
    addedAny = true;
    if (existingUrls.has(mediaUrl)) continue;

    const ext = path.extname(filename).toLowerCase();
    const isVideo = ext === ".mp4" || ext === ".webm" || ext === ".mov";
    const stat = fs.statSync(path.join(galleryDir, filename));
    const id = `local-${crypto.createHash("md5").update(filename).digest("hex").slice(0, 10)}`;
    insertMem.run(
      id,
      "alb-2026-archive",
      formatTitleFromFilename(filename),
      "Added from local gallery archive. 💛",
      inferDateFromFilename(filename),
      isVideo ? "video" : "image",
      mediaUrl,
      isVideo ? `video/${ext.slice(1)}` : `image/${ext === ".jpg" ? "jpeg" : ext.slice(1)}`,
      stat.size,
      nextOrder++,
      0,
      now
    );
  }

  if (addedAny) {
    try {
      db.prepare(
        "INSERT OR REPLACE INTO site_config (id, published_json, draft_json, has_unpublished_changes, last_updated_at, published_at) VALUES ('synced_gallery_files', ?, ?, 0, ?, ?)"
      ).run(JSON.stringify(Array.from(syncedSet)), JSON.stringify(Array.from(syncedSet)), now, now);
    } catch {
      // ignore
    }
  }
}

export async function listMemories(): Promise<MemoryItem[]> {
  await syncPublicGalleryToDb();
  const fb = await getFirebaseAdmin();
  if (fb) {
    const snap = await fb.db.collection("memories").orderBy("sortOrder", "asc").get();
    return snap.docs.map((d) => d.data() as MemoryItem);
  }

  const db = getSqlite();
  const rows = db
    .prepare("SELECT * FROM memories ORDER BY sort_order ASC, date ASC, created_at ASC")
    .all() as Array<{
    id: string;
    album_id: string | null;
    title: string;
    caption: string;
    date: string;
    media_type: "image" | "video";
    media_url: string;
    mime_type: string;
    file_size: number;
    sort_order: number;
    is_hidden?: number;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    albumId: r.album_id,
    title: r.title,
    caption: r.caption,
    date: r.date,
    mediaType: r.media_type,
    mediaUrl: r.media_url,
    mimeType: r.mime_type,
    fileSize: r.file_size,
    sortOrder: r.sort_order,
    isHidden: r.is_hidden === 1,
    isSample: false,
    createdAt: r.created_at,
  }));
}

export async function createMemory(
  input: Omit<MemoryItem, "id" | "sortOrder" | "createdAt">
): Promise<MemoryItem> {
  const now = new Date().toISOString();
  const existing = await listMemories();
  const item: MemoryItem = {
    ...input,
    id: `mem-${crypto.randomUUID().slice(0, 10)}`,
    sortOrder: existing.length,
    isHidden: Boolean(input.isHidden),
    isSample: false,
    createdAt: now,
  };

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("memories").doc(item.id).set(item);
    return item;
  }

  const db = getSqlite();
  db.prepare(
    "INSERT INTO memories (id, album_id, title, caption, date, media_type, media_url, mime_type, file_size, sort_order, is_hidden, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(
    item.id,
    item.albumId,
    item.title,
    item.caption,
    item.date,
    item.mediaType,
    item.mediaUrl,
    item.mimeType,
    item.fileSize,
    item.sortOrder,
    item.isHidden ? 1 : 0,
    item.createdAt
  );
  touchUpdatedAt();
  return item;
}

export async function updateMemory(
  id: string,
  patch: Partial<
    Pick<
      MemoryItem,
      | "albumId"
      | "title"
      | "caption"
      | "date"
      | "mediaType"
      | "mediaUrl"
      | "mimeType"
      | "fileSize"
      | "sortOrder"
      | "isHidden"
    >
  >
): Promise<MemoryItem | null> {
  const all = await listMemories();
  const current = all.find((m) => m.id === id);
  if (!current) return null;
  const cleanPatch = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined)
  ) as typeof patch;
  const updated: MemoryItem = { ...current, ...cleanPatch };

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("memories").doc(id).set(updated);
    return updated;
  }

  const db = getSqlite();
  db.prepare(
    "UPDATE memories SET album_id = ?, title = ?, caption = ?, date = ?, media_type = ?, media_url = ?, mime_type = ?, file_size = ?, sort_order = ?, is_hidden = ? WHERE id = ?"
  ).run(
    updated.albumId,
    updated.title,
    updated.caption,
    updated.date,
    updated.mediaType,
    updated.mediaUrl,
    updated.mimeType,
    updated.fileSize,
    updated.sortOrder,
    updated.isHidden ? 1 : 0,
    id
  );
  touchUpdatedAt();
  return updated;
}

export async function reorderMemories(orderedIds: string[]): Promise<void> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    const batch = fb.db.batch();
    orderedIds.forEach((id, index) => {
      batch.update(fb.db.collection("memories").doc(id), { sortOrder: index });
    });
    await batch.commit();
    return;
  }

  const db = getSqlite();
  const stmt = db.prepare("UPDATE memories SET sort_order = ? WHERE id = ?");
  orderedIds.forEach((id, index) => stmt.run(index, id));
  touchUpdatedAt();
}

export async function deleteMemory(id: string): Promise<void> {
  const all = await listMemories();
  const target = all.find((m) => m.id === id);
  if (target) {
    await deleteUploadedFileByUrl(target.mediaUrl);
  }

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("memories").doc(id).delete();
    return;
  }

  const db = getSqlite();
  db.prepare("DELETE FROM memories WHERE id = ?").run(id);
  touchUpdatedAt();
}

export async function listMilestones(): Promise<TimelineMilestone[]> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    await ensureFirebaseSeeded();
    const snap = await fb.db.collection("milestones").orderBy("sortOrder", "asc").get();
    return snap.docs.map((d) => d.data() as TimelineMilestone);
  }

  const db = getSqlite();
  const rows = db
    .prepare("SELECT * FROM milestones ORDER BY sort_order ASC, date ASC")
    .all() as Array<{
    id: string;
    date: string;
    month_index: number;
    title: string;
    description: string;
    tag: string;
    highlight_type: "standard" | "last-sunday" | "final-day";
    media_url: string | null;
    media_type: "image" | "video" | null;
    sort_order: number;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    date: r.date,
    monthIndex: r.month_index,
    title: r.title,
    description: r.description,
    tag: r.tag,
    highlightType: r.highlight_type,
    mediaUrl: r.media_url,
    mediaType: r.media_type,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
  }));
}

export async function createMilestone(
  input: Omit<TimelineMilestone, "id" | "sortOrder" | "createdAt" | "monthIndex">
): Promise<TimelineMilestone> {
  const now = new Date().toISOString();
  const existing = await listMilestones();
  const monthPart = Number(input.date.split("-")[1] ?? "1") - 1;
  const monthIndex = Number.isNaN(monthPart) ? 0 : Math.min(11, Math.max(0, monthPart));
  const item: TimelineMilestone = {
    ...input,
    id: `ms-${crypto.randomUUID().slice(0, 8)}`,
    monthIndex,
    sortOrder: existing.length,
    createdAt: now,
  };

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("milestones").doc(item.id).set(item);
    return item;
  }

  const db = getSqlite();
  db.prepare(
    "INSERT INTO milestones (id, date, month_index, title, description, tag, highlight_type, media_url, media_type, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(
    item.id,
    item.date,
    item.monthIndex,
    item.title,
    item.description,
    item.tag,
    item.highlightType,
    item.mediaUrl ?? null,
    item.mediaType ?? null,
    item.sortOrder,
    item.createdAt
  );
  touchUpdatedAt();
  return item;
}

export async function updateMilestone(
  id: string,
  patch: Partial<Omit<TimelineMilestone, "id" | "createdAt">>
): Promise<TimelineMilestone | null> {
  const all = await listMilestones();
  const current = all.find((m) => m.id === id);
  if (!current) return null;
  const cleanPatch = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined)
  ) as typeof patch;
  const nextDate = cleanPatch.date ?? current.date;
  const monthPart = Number(nextDate.split("-")[1] ?? "1") - 1;
  const monthIndex = Number.isNaN(monthPart) ? current.monthIndex : Math.min(11, Math.max(0, monthPart));
  const updated: TimelineMilestone = { ...current, ...cleanPatch, date: nextDate, monthIndex };

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("milestones").doc(id).set(updated);
    return updated;
  }

  const db = getSqlite();
  db.prepare(
    "UPDATE milestones SET date = ?, month_index = ?, title = ?, description = ?, tag = ?, highlight_type = ?, media_url = ?, media_type = ?, sort_order = ? WHERE id = ?"
  ).run(
    updated.date,
    updated.monthIndex,
    updated.title,
    updated.description,
    updated.tag,
    updated.highlightType,
    updated.mediaUrl ?? null,
    updated.mediaType ?? null,
    updated.sortOrder,
    id
  );
  touchUpdatedAt();
  return updated;
}

export async function reorderMilestones(orderedIds: string[]): Promise<void> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    const batch = fb.db.batch();
    orderedIds.forEach((id, index) => {
      batch.update(fb.db.collection("milestones").doc(id), { sortOrder: index });
    });
    await batch.commit();
    return;
  }

  const db = getSqlite();
  const stmt = db.prepare("UPDATE milestones SET sort_order = ? WHERE id = ?");
  orderedIds.forEach((id, index) => stmt.run(index, id));
  touchUpdatedAt();
}

export async function deleteMilestone(id: string): Promise<void> {
  const all = await listMilestones();
  const target = all.find((m) => m.id === id);
  if (target?.mediaUrl) {
    await deleteUploadedFileByUrl(target.mediaUrl);
  }

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("milestones").doc(id).delete();
    return;
  }

  const db = getSqlite();
  db.prepare("DELETE FROM milestones WHERE id = ?").run(id);
  touchUpdatedAt();
}

export async function listMusicTracks(): Promise<MusicTrack[]> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    const snap = await fb.db.collection("music_tracks").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => d.data() as MusicTrack);
  }

  const db = getSqlite();
  const rows = db
    .prepare("SELECT * FROM music_tracks ORDER BY is_default DESC, created_at DESC")
    .all() as Array<{
    id: string;
    title: string;
    artist: string;
    url: string;
    mime_type: string;
    file_size: number;
    is_default: number;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    artist: r.artist,
    url: r.url,
    mimeType: r.mime_type,
    fileSize: r.file_size,
    isDefault: r.is_default === 1,
    createdAt: r.created_at,
  }));
}

export async function createMusicTrack(
  input: Omit<MusicTrack, "id" | "createdAt">
): Promise<MusicTrack> {
  const now = new Date().toISOString();
  const track: MusicTrack = {
    ...input,
    id: `trk-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: now,
  };

  const fb = await getFirebaseAdmin();
  if (fb) {
    if (track.isDefault) {
      const snap = await fb.db.collection("music_tracks").get();
      for (const d of snap.docs) {
        await d.ref.update({ isDefault: false });
      }
    }
    await fb.db.collection("music_tracks").doc(track.id).set(track);
    return track;
  }

  const db = getSqlite();
  if (track.isDefault) {
    db.prepare("UPDATE music_tracks SET is_default = 0").run();
  }
  db.prepare(
    "INSERT INTO music_tracks (id, title, artist, url, mime_type, file_size, is_default, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(
    track.id,
    track.title,
    track.artist,
    track.url,
    track.mimeType,
    track.fileSize,
    track.isDefault ? 1 : 0,
    track.createdAt
  );
  touchUpdatedAt();
  return track;
}

export async function setDefaultMusicTrack(id: string): Promise<void> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    const snap = await fb.db.collection("music_tracks").get();
    for (const d of snap.docs) {
      await d.ref.update({ isDefault: d.id === id });
    }
    return;
  }

  const db = getSqlite();
  db.prepare("UPDATE music_tracks SET is_default = CASE WHEN id = ? THEN 1 ELSE 0 END").run(id);
  touchUpdatedAt();
}

export async function deleteMusicTrack(id: string): Promise<void> {
  const tracks = await listMusicTracks();
  const target = tracks.find((t) => t.id === id);
  if (target) {
    await deleteUploadedFileByUrl(target.url);
  }

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("music_tracks").doc(id).delete();
    return;
  }

  const db = getSqlite();
  db.prepare("DELETE FROM music_tracks WHERE id = ?").run(id);
  touchUpdatedAt();
}

export async function saveUploadedFile(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string,
  folder: UploadTabFolder = "media"
): Promise<{
  url: string;
  fileSize: number;
  filename: string;
  imagekitUrl?: string | null;
  firebaseUrl?: string | null;
}> {
  const ext = path.extname(originalName).replace(/[^a-zA-Z0-9.]/g, "") || ".bin";
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext.toLowerCase()}`;

  let imagekitUrl: string | null = null;
  let firebaseUrl: string | null = null;

  // 1. Upload to ImageKit under /nwwish/<tab-folder> when configured
  if (isImageKitConfigured()) {
    try {
      const ik = await uploadToImageKit(fileBuffer, originalName, mimeType, folder);
      imagekitUrl = ik.url;
    } catch (err) {
      console.error("ImageKit upload error (falling back if available):", err);
    }
  }

  // 2. Upload/mirror to Firebase Storage under public-media/nwwish/<tab-folder> when configured
  const fb = await getFirebaseAdmin();
  if (fb) {
    const bucket = fb.storage.bucket();
    const objectPath = `public-media/nwwish/${folder}/${filename}`;
    const fileRef = bucket.file(objectPath);
    await fileRef.save(fileBuffer, {
      metadata: {
        contentType: mimeType,
        cacheControl: "public, max-age=31536000",
      },
    });
    await fileRef.makePublic();
    firebaseUrl = `https://storage.googleapis.com/${bucket.name}/${objectPath}`;
  }

  if (imagekitUrl || firebaseUrl) {
    return {
      url: imagekitUrl ?? firebaseUrl!,
      fileSize: fileBuffer.length,
      filename,
      imagekitUrl,
      firebaseUrl,
    };
  }

  // 3. Local disk fallback when offline / cloud unconfigured
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const dest = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(dest, fileBuffer);
  return {
    url: `/api/media/${filename}`,
    fileSize: fileBuffer.length,
    filename,
    imagekitUrl: null,
    firebaseUrl: null,
  };
}

export async function deleteUploadedFileByUrl(url: string): Promise<void> {
  if (!url.startsWith("/api/media/")) return;
  const filename = path.basename(url);
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return;
  const target = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(target)) {
    try {
      fs.unlinkSync(target);
    } catch {
      // ignore if locked
    }
  }
}

export function getLocalMediaFilePath(filename: string): string | null {
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) return null;
  const filePath = path.join(UPLOADS_DIR, filename);
  if (!fs.existsSync(filePath)) return null;
  return filePath;
}

function touchUpdatedAt() {
  if (!sqliteDb) return;
  sqliteDb
    .prepare("UPDATE site_config SET last_updated_at = ? WHERE id = 'main'")
    .run(new Date().toISOString());
}

export async function getPublicSiteBundle(previewMode = false): Promise<FullSiteBundle> {
  try {
    const [doc, albums, realMemories, milestones, tracks] = await Promise.all([
      getSiteDocument(),
      listAlbums(),
      listMemories(),
      listMilestones(),
      listMusicTracks(),
    ]);

    const visibleMemories = realMemories.filter((m) => !m.isHidden);
    const content = previewMode ? doc.draft : doc.published;
    const memories =
      visibleMemories.length > 0
        ? visibleMemories
        : realMemories.length === 0 && content.memoriesPage.showSamplePlaceholders
        ? SAMPLE_PLACEHOLDER_MEMORIES
        : [];

    return {
      content,
      isPreview: previewMode,
      hasUnpublishedChanges: doc.hasUnpublishedChanges,
      lastUpdatedAt: doc.lastUpdatedAt,
      publishedAt: doc.publishedAt,
      albums,
      memories,
      milestones,
      tracks,
    };
  } catch (err) {
    console.error("getPublicSiteBundle fallback to defaults:", err);
    const now = new Date().toISOString();
    return {
      content: deepClone(DEFAULT_SITE_CONTENT),
      isPreview: previewMode,
      hasUnpublishedChanges: false,
      lastUpdatedAt: now,
      publishedAt: now,
      albums: deepClone(DEFAULT_ALBUMS),
      memories: DEFAULT_LOCAL_MEMORIES.length > 0 ? DEFAULT_LOCAL_MEMORIES : SAMPLE_PLACEHOLDER_MEMORIES,
      milestones: deepClone(DEFAULT_MILESTONES),
      tracks: [],
    };
  }
}

export async function listFeedbackEntries(): Promise<FeedbackEntry[]> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    const snap = await fb.db.collection("feedback").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => {
      const row = d.data() as Omit<FeedbackEntry, "id">;
      return { id: d.id, ...row };
    });
  }

  const db = getSqlite();
  const rows = db
    .prepare(
      "SELECT id, author_name, rating, message, created_at FROM feedback ORDER BY created_at DESC"
    )
    .all() as Array<{
    id: string;
    author_name: string;
    rating: number;
    message: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    authorName: r.author_name,
    rating: r.rating,
    message: r.message,
    createdAt: r.created_at,
  }));
}

export async function createFeedbackEntry(input: {
  authorName: string;
  rating: number;
  message: string;
}): Promise<FeedbackEntry> {
  const entry: FeedbackEntry = {
    id: `fb-${crypto.randomUUID()}`,
    authorName: input.authorName.trim() || "Kanmani",
    rating: Math.max(1, Math.min(5, Math.round(input.rating))),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };

  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("feedback").doc(entry.id).set(entry);
    return entry;
  }

  const db = getSqlite();
  db.prepare(
    "INSERT INTO feedback (id, author_name, rating, message, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(entry.id, entry.authorName, entry.rating, entry.message, entry.createdAt);

  return entry;
}

export async function deleteFeedbackEntry(id: string): Promise<void> {
  const fb = await getFirebaseAdmin();
  if (fb) {
    await fb.db.collection("feedback").doc(id).delete();
    return;
  }

  const db = getSqlite();
  db.prepare("DELETE FROM feedback WHERE id = ?").run(id);
}

export async function getAdminStats(): Promise<AdminStats> {
  const [doc, albums, memories, milestones, tracks, feedback] = await Promise.all([
    getSiteDocument(),
    listAlbums(),
    listMemories(),
    listMilestones(),
    listMusicTracks(),
    listFeedbackEntries(),
  ]);

  return {
    totalMemories: memories.length,
    photoCount: memories.filter((m) => m.mediaType === "image").length,
    videoCount: memories.filter((m) => m.mediaType === "video").length,
    totalMilestones: milestones.length,
    totalAlbums: albums.length,
    totalTracks: tracks.length,
    totalFeedback: feedback.length,
    lastUpdatedAt: doc.lastUpdatedAt,
    publishedAt: doc.publishedAt,
    hasUnpublishedChanges: doc.hasUnpublishedChanges,
    backendMode: isFirebaseConfigured() ? "firebase" : "sqlite",
  };
}
