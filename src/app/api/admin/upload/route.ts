import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/server/auth";
import { normalizeUploadFolder } from "@/lib/server/imagekit";
import { saveUploadedFile } from "@/lib/server/store";

const MAX_BYTES = 150 * 1024 * 1024; // 150 MB

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    const mime = file.type || "application/octet-stream";
    const isAllowed =
      mime.startsWith("image/") || mime.startsWith("video/") || mime.startsWith("audio/");

    if (!isAllowed) {
      return NextResponse.json(
        { error: "Only image, video, and audio files are permitted." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds maximum 150 MB size limit." },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const folder = normalizeUploadFolder(formData.get("folder"));
    const saved = await saveUploadedFile(buffer, file.name, mime, folder);

    const mediaKind = mime.startsWith("video/")
      ? "video"
      : mime.startsWith("audio/")
      ? "audio"
      : "image";

    return NextResponse.json({
      ok: true,
      url: saved.url,
      imagekitUrl: saved.imagekitUrl ?? null,
      firebaseUrl: saved.firebaseUrl ?? null,
      folder: `/nwwish/${folder}`,
      fileSize: saved.fileSize,
      filename: saved.filename,
      mimeType: mime,
      mediaKind,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Upload error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
