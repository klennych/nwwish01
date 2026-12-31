import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/server/auth";
import {
  createMilestone,
  deleteMilestone,
  reorderMilestones,
  updateMilestone,
} from "@/lib/server/store";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as {
      date?: string;
      title?: string;
      description?: string;
      tag?: string;
      highlightType?: "standard" | "last-sunday" | "final-day";
      mediaUrl?: string | null;
      mediaType?: "image" | "video" | null;
    };

    if (!body.date || !body.title) {
      return NextResponse.json({ error: "Date and title are required." }, { status: 400 });
    }

    const milestone = await createMilestone({
      date: body.date,
      title: body.title.trim(),
      description: (body.description ?? "").trim(),
      tag: (body.tag ?? "").trim(),
      highlightType: body.highlightType ?? "standard",
      mediaUrl: body.mediaUrl ?? null,
      mediaType: body.mediaType ?? null,
    });
    revalidatePath("/2026");
    return NextResponse.json({ ok: true, milestone });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create milestone." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as {
      id?: string;
      orderedIds?: string[];
      date?: string;
      title?: string;
      description?: string;
      tag?: string;
      highlightType?: "standard" | "last-sunday" | "final-day";
      mediaUrl?: string | null;
      mediaType?: "image" | "video" | null;
    };

    if (Array.isArray(body.orderedIds)) {
      await reorderMilestones(body.orderedIds);
      revalidatePath("/2026");
      return NextResponse.json({ ok: true });
    }

    if (!body.id) {
      return NextResponse.json({ error: "Milestone id is required." }, { status: 400 });
    }

    const milestone = await updateMilestone(body.id, {
      date: body.date,
      title: body.title,
      description: body.description,
      tag: body.tag,
      highlightType: body.highlightType,
      mediaUrl: body.mediaUrl,
      mediaType: body.mediaType,
    });
    if (!milestone) {
      return NextResponse.json({ error: "Milestone not found." }, { status: 404 });
    }
    revalidatePath("/2026");
    return NextResponse.json({ ok: true, milestone });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update milestone." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminSession();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Milestone id is required." }, { status: 400 });
    }
    await deleteMilestone(id);
    revalidatePath("/2026");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete milestone." }, { status: 500 });
  }
}
