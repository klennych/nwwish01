import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/server/auth";
import { createAlbum, deleteAlbum } from "@/lib/server/store";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = (await request.json()) as { name?: string; description?: string };
    if (!body.name || !body.name.trim()) {
      return NextResponse.json({ error: "Album name is required." }, { status: 400 });
    }
    const album = await createAlbum({
      name: body.name,
      description: body.description ?? "",
    });
    revalidatePath("/memories");
    return NextResponse.json({ ok: true, album });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create album." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdminSession();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Album id is required." }, { status: 400 });
    }
    await deleteAlbum(id);
    revalidatePath("/memories");
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete album." }, { status: 500 });
  }
}
