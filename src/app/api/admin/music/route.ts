import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/server/auth";
import {
  createMusicTrack,
  deleteMusicTrack,
  setDefaultMusicTrack,
} from "@/lib/server/store";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as {
      title?: string;
      artist?: string;
      url?: string;
      mimeType?: string;
      fileSize?: number;
      isDefault?: boolean;
    };

    if (!body.url || !body.title) {
      return NextResponse.json({ error: "Title and audio URL are required." }, { status: 400 });
    }

    const track = await createMusicTrack({
      title: body.title.trim(),
      artist: (body.artist ?? "Uploaded Soundtrack").trim(),
      url: body.url,
      mimeType: body.mimeType || "audio/mpeg",
      fileSize: body.fileSize ?? 0,
      isDefault: Boolean(body.isDefault),
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, track });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to add music track." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as { id?: string };
    if (!body.id) {
      return NextResponse.json({ error: "Track id is required." }, { status: 400 });
    }
    await setDefaultMusicTrack(body.id);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update default track." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminSession();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Track id is required." }, { status: 400 });
    }
    await deleteMusicTrack(id);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete track." }, { status: 500 });
  }
}
