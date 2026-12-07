import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isOnboardingComplete } from "@/lib/agents/onboarding";
import { getCurrentProfile } from "@/lib/supabase/profiles";
import { createInterviewSession, createLearnSession } from "@/lib/supabase/sessions";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in to start a session." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const values = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const mode = values.mode === "interview" ? "interview" : "learn";
  const topic = typeof values.topic === "string" ? values.topic.trim() : "";
  if (!topic || topic.length > 200) {
    return NextResponse.json({ error: "Enter a topic of up to 200 characters." }, { status: 400 });
  }

  try {
    const profile = await getCurrentProfile();
    if (
      !profile ||
      !isOnboardingComplete({
        name: profile.name,
        age: profile.age,
        topic: profile.topic ?? "",
        field: profile.target_field ?? "",
      })
    ) {
      return NextResponse.json({ error: "Complete onboarding before starting a session." }, { status: 403 });
    }

    const session = mode === "interview"
      ? await createInterviewSession(topic)
      : await createLearnSession(topic);
    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start session.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
