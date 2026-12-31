import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/server/auth";
import {
  createMemory,
  deleteMemory,
  deleteUploadedFileByUrl,
  listMemories,
  reorderMemories,
  updateMemory,
} from "@/lib/server/store";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as {
      albumId?: string | null;
      title?: string;
      caption?: string;
      date?: string;
      mediaType?: "image" | "video";
      mediaUrl?: string;
      mimeType?: string;
      fileSize?: number;
    };

    if (!body.mediaUrl || !body.mediaType || !body.title) {
      return NextResponse.json(
        { error: "Title, mediaType, and mediaUrl are required." },
        { status: 400 }
      );
    }

    const item = await createMemory({
      albumId: body.albumId ?? null,
      title: body.title.trim(),
      caption: (body.caption ?? "").trim(),
      date: body.date || "2026-12-31",
      mediaType: body.mediaType,
      mediaUrl: body.mediaUrl,
      mimeType: body.mimeType || (body.mediaType === "video" ? "video/mp4" : "image/jpeg"),
      fileSize: body.fileSize ?? 0,
    });
    revalidatePath("/memories");
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create memory." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as {
      id?: string;
      orderedIds?: string[];
      albumId?: string | null;
      title?: string;
      caption?: string;
      date?: string;
      mediaType?: "image" | "video";
      mediaUrl?: string;
      mimeType?: string;
      fileSize?: number;
      isHidden?: boolean;
    };

    if (Array.isArray(body.orderedIds)) {
      await reorderMemories(body.orderedIds);
      revalidatePath("/memories");
      return NextResponse.json({ ok: true });
    }

    if (!body.id) {
      return NextResponse.json({ error: "Memory id is required." }, { status: 400 });
    }

    // If replacing mediaUrl, clean up old local file
    if (body.mediaUrl) {
      const existing = (await listMemories()).find((m) => m.id === body.id);
      if (existing && existing.mediaUrl !== body.mediaUrl) {
        await deleteUploadedFileByUrl(existing.mediaUrl);
      }
    }

    const item = await updateMemory(body.id, {
      albumId: body.albumId,
      title: body.title,
      caption: body.caption,
      date: body.date,
      mediaType: body.mediaType,
      mediaUrl: body.mediaUrl,
      mimeType: body.mimeType,
      fileSize: body.fileSize,
      isHidden: body.isHidden,
    });
    if (!item) {
      return NextResponse.json({ error: "Memory not found." }, { status: 404 });
    }
    revalidatePath("/memories");
    return NextResponse.json({ ok: true, item });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update memory." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminSession();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Memory id is required." }, { status: 400 });
    }
    await deleteMemory(id);
    revalidatePath("/memories");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete memory." }, { status: 500 });
  }
}
