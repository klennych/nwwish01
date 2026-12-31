import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession, requireAdminSession } from "@/lib/server/auth";
import { updateAdminPassword, verifyAdminCredentials } from "@/lib/server/store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await requireAdminSession();
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    if (!body.currentPassword || !body.newPassword || body.newPassword.length < 4) {
      return NextResponse.json(
        { error: "Current password and a new password (min 4 chars) are required." },
        { status: 400 }
      );
    }

    const valid = await verifyAdminCredentials(session.email, body.currentPassword);
    if (!valid) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
    }

    await updateAdminPassword(session.email, body.newPassword);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update password." }, { status: 500 });
  }
}
