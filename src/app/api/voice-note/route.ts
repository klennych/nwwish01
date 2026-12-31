import { NextResponse, type NextRequest } from "next/server";
import {
  createFeedbackEntry,
  listFeedbackEntries,
  saveUploadedFile,
} from "@/lib/server/store";

const PREFIX = "VOICE_NOTE::";

export async function GET() {
  try {
    const all = await listFeedbackEntries();
    const notes = all
      .filter((f) => f.message.startsWith(PREFIX))
      .map((f) => ({
        id: f.id,
        senderName: f.authorName.replace(/^Voice Note ·\s*/i, "") || "Kanmani",
        audioUrl: f.message.slice(PREFIX.length),
        createdAt: f.createdAt,
      }));
    return NextResponse.json({ notes }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Failed to list voice notes:", err);
    return NextResponse.json({ error: "Failed to load voice notes." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const senderName = String(formData.get("senderName") ?? "Kanmani").trim() || "Kanmani";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No audio recording provided." }, { status: 400 });
    }
    if (file.size > 30 * 1024 * 1024) {
      return NextResponse.json({ error: "Recording exceeds 30 MB limit." }, { status: 413 });
    }

    const mime = file.type || "audio/webm";
    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await saveUploadedFile(buffer, file.name || "voice-note.webm", mime, "music");

    const entry = await createFeedbackEntry({
      authorName: `Voice Note · ${senderName}`,
      rating: 5,
      message: `${PREFIX}${saved.url}`,
    });

    return NextResponse.json({
      ok: true,
      note: {
        id: entry.id,
        senderName,
        audioUrl: saved.url,
        createdAt: entry.createdAt,
      },
    });
  } catch (err) {
    console.error("Failed to save voice note:", err);
    return NextResponse.json({ error: "Failed to save voice note." }, { status: 500 });
  }
}
