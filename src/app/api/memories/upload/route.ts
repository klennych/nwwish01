import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createMemory, saveUploadedFile } from "@/lib/server/store";

const MAX_BYTES = 150 * 1024 * 1024; // 150 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Please choose an image or video file." }, { status: 400 });
    }

    const mime = file.type || "application/octet-stream";
    if (!mime.startsWith("image/") && !mime.startsWith("video/")) {
      return NextResponse.json(
        { error: "Only image and video files are permitted." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds maximum 150 MB size limit." },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await saveUploadedFile(buffer, file.name, mime, "media");
    const mediaType: "image" | "video" = mime.startsWith("video/") ? "video" : "image";

    const rawTitle = String(formData.get("title") ?? "").trim();
    const title = rawTitle || file.name.replace(/\.[^.]+$/, "") || "2026 Memory";
    const caption = String(formData.get("caption") ?? "").trim();
    const date = String(formData.get("date") ?? "2026-12-31").trim() || "2026-12-31";
    const albumIdRaw = String(formData.get("albumId") ?? "").trim();

    const item = await createMemory({
      albumId: albumIdRaw || null,
      title,
      caption,
      date,
      mediaType,
      mediaUrl: saved.url,
      mimeType: mime,
      fileSize: saved.fileSize,
    });

    revalidatePath("/memories");
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    console.error("Public memory upload error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
