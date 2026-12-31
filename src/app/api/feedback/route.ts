import { NextResponse } from "next/server";
import { createFeedbackEntry } from "@/lib/server/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      authorName?: string;
      rating?: number;
      message?: string;
    };

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const rating = typeof body.rating === "number" ? body.rating : 5;
    const authorName =
      typeof body.authorName === "string" && body.authorName.trim()
        ? body.authorName.trim()
        : "Kanmani";

    if (!message) {
      return NextResponse.json(
        { error: "Please write a short message before sending." },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5 stars." },
        { status: 400 }
      );
    }

    const entry = await createFeedbackEntry({ authorName, rating, message });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    console.error("Submit feedback error:", err);
    return NextResponse.json({ error: "Failed to save feedback." }, { status: 500 });
  }
}
