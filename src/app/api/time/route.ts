import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      serverNowMs: Date.now(),
      serverIso: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
