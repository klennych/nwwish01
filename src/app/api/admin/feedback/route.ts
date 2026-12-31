import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/server/auth";
import { deleteFeedbackEntry, listFeedbackEntries } from "@/lib/server/store";

export async function GET() {
  try {
    await requireAdminSession();
    const feedback = await listFeedbackEntries();
    return NextResponse.json({ feedback });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch feedback." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdminSession();
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing feedback id." }, { status: 400 });
    }
    await deleteFeedbackEntry(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete feedback." }, { status: 500 });
  }
}
