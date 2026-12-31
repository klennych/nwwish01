import { NextResponse, type NextRequest } from "next/server";
import { createFeedbackEntry, listFeedbackEntries } from "@/lib/server/store";

const PREFIX = "TIME_CAPSULE::";

function parseCapsule(raw: string): { unlockAt: string; secretMessage: string } | null {
  if (!raw.startsWith(PREFIX)) return null;
  const rest = raw.slice(PREFIX.length);
  const sep = rest.indexOf("::");
  if (sep === -1) return null;
  return {
    unlockAt: rest.slice(0, sep),
    secretMessage: rest.slice(sep + 2),
  };
}

export async function GET() {
  try {
    const all = await listFeedbackEntries();
    const now = Date.now();
    const capsules = all
      .map((f) => {
        const parsed = parseCapsule(f.message);
        if (!parsed) return null;
        const unlockMs = new Date(parsed.unlockAt).getTime();
        const unlocked = Number.isFinite(unlockMs) ? now >= unlockMs : false;
        return {
          id: f.id,
          senderName: f.authorName.replace(/^Time Capsule ·\s*/i, "") || "Kanmani",
          unlockAt: parsed.unlockAt,
          createdAt: f.createdAt,
          unlocked,
          // Never send secret message in public API while locked
          message: unlocked ? parsed.secretMessage : null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return NextResponse.json({ capsules }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Failed to load time capsules:", err);
    return NextResponse.json({ error: "Failed to load time capsules." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      senderName?: string;
      message?: string;
      unlockAt?: string;
    };

    const message = (body.message ?? "").trim();
    if (!message) {
      return NextResponse.json({ error: "Please write a message for the time capsule." }, { status: 400 });
    }

    const senderName = (body.senderName ?? "Kanmani").trim() || "Kanmani";
    const unlockAt = body.unlockAt && !Number.isNaN(Date.parse(body.unlockAt))
      ? new Date(body.unlockAt).toISOString()
      : "2027-12-31T18:29:59.000Z"; // Dec 31, 2027 23:59:59 IST

    const entry = await createFeedbackEntry({
      authorName: `Time Capsule · ${senderName}`,
      rating: 5,
      message: `${PREFIX}${unlockAt}::${message}`,
    });

    const unlocked = Date.now() >= new Date(unlockAt).getTime();
    return NextResponse.json({
      ok: true,
      capsule: {
        id: entry.id,
        senderName,
        unlockAt,
        createdAt: entry.createdAt,
        unlocked,
        message: unlocked ? message : null,
      },
    });
  } catch (err) {
    console.error("Failed to seal time capsule:", err);
    return NextResponse.json({ error: "Failed to seal time capsule." }, { status: 500 });
  }
}
