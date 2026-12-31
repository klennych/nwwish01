import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE_NAME, requireAdminSession } from "@/lib/server/auth";
import { publishDraftChanges, saveDraftContent } from "@/lib/server/store";
import type { SiteContent } from "@/lib/types";

function revalidatePublicRoutes() {
  const routes = ["/", "/welcome", "/2026", "/memories", "/my-words", "/countdown", "/celebration"];
  routes.forEach((r) => revalidatePath(r));
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as {
      content: SiteContent;
      publish?: boolean;
    };
    if (!body?.content) {
      return NextResponse.json({ error: "Missing content payload." }, { status: 400 });
    }
    const doc = await saveDraftContent(body.content, body.publish !== false);
    revalidatePublicRoutes();
    return NextResponse.json({ ok: true, doc });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Save content error:", err);
    return NextResponse.json({ error: "Failed to save content." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as { action?: "publish" | "preview-on" | "preview-off" };
    if (body.action === "publish") {
      const doc = await publishDraftChanges();
      revalidatePublicRoutes();
      const res = NextResponse.json({ ok: true, doc });
      res.cookies.delete(PREVIEW_COOKIE_NAME);
      return res;
    }
    if (body.action === "preview-on") {
      const res = NextResponse.json({ ok: true, previewEnabled: true });
      res.cookies.set(PREVIEW_COOKIE_NAME, "1", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 2,
      });
      return res;
    }
    if (body.action === "preview-off") {
      const res = NextResponse.json({ ok: true, previewEnabled: false });
      res.cookies.delete(PREVIEW_COOKIE_NAME);
      return res;
    }
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to execute action." }, { status: 500 });
  }
}
