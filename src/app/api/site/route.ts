import { NextResponse } from "next/server";
import { isPreviewEnabled } from "@/lib/server/auth";
import { getPublicSiteBundle } from "@/lib/server/store";

export async function GET() {
  try {
    const preview = await isPreviewEnabled();
    const bundle = await getPublicSiteBundle(preview);
    return NextResponse.json(bundle, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Failed to load site bundle:", err);
    return NextResponse.json({ error: "Failed to load site data." }, { status: 500 });
  }
}
