import { NextResponse } from "next/server";
import { PREVIEW_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/lib/server/auth";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(PREVIEW_COOKIE_NAME);
  return response;
}
