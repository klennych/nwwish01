import crypto from "node:crypto";
import path from "node:path";

export type UploadTabFolder = "media" | "timeline" | "music" | "celebration";

const ALLOWED_FOLDERS = new Set<UploadTabFolder>([
  "media",
  "timeline",
  "music",
  "celebration",
]);

export function normalizeUploadFolder(input: unknown): UploadTabFolder {
  if (typeof input === "string" && ALLOWED_FOLDERS.has(input as UploadTabFolder)) {
    return input as UploadTabFolder;
  }
  return "media";
}

export function isImageKitConfigured(): boolean {
  return Boolean(
    process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_URL_ENDPOINT
  );
}

export async function uploadToImageKit(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string,
  folder: UploadTabFolder
): Promise<{ url: string; fileId: string; filePath: string }> {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY!;
  const ext = path.extname(originalName).replace(/[^a-zA-Z0-9.]/g, "") || ".bin";
  const baseName = path
    .basename(originalName, path.extname(originalName))
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 40) || "file";
  const uniqueName = `${baseName}-${Date.now()}-${crypto.randomUUID().slice(0, 6)}${ext.toLowerCase()}`;

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
  formData.append("file", blob, uniqueName);
  formData.append("fileName", uniqueName);
  formData.append("folder", `/nwwish/${folder}`);
  formData.append("useUniqueFileName", "false");

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: authHeader,
    },
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`ImageKit upload failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    url: string;
    fileId: string;
    filePath: string;
  };
  return data;
}
