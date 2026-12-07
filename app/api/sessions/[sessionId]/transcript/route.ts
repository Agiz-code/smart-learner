import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { finishLearnSession, persistLearnTranscript, type TranscriptTurn } from "@/lib/supabase/sessions";

const isTranscriptTurn = (value: unknown): value is TranscriptTurn => {
  if (!value || typeof value !== "object") return false;
  const turn = value as Record<string, unknown>;
  return (
    (turn.role === "user" || turn.role === "assistant") &&
    typeof turn.text === "string" &&
    turn.text.length <= 10000 &&
    typeof turn.timestamp === "string" &&
    Number.isFinite(Date.parse(turn.timestamp))
  );
};

export async function PUT(
  request: Request,
  context: { params: Promise<{ sessionId: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in is required." }, { status: 401 });

  const { sessionId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Transcript format is invalid." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  if (
    !Array.isArray(payload.turns) ||
    payload.turns.length > 1000 ||
    !payload.turns.every(isTranscriptTurn)
  ) {
    return NextResponse.json({ error: "Transcript format is invalid." }, { status: 400 });
  }

  const turns = payload.turns as TranscriptTurn[];
  const finished = payload.finished === true;
  const status = payload.status === "interrupted" ? "interrupted" : "complete";

  try {
    if (finished) {
      await finishLearnSession(sessionId, turns, status);
    } else {
      await persistLearnTranscript(sessionId, turns);
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save transcript.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
