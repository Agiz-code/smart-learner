import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  isOnboardingComplete,
  type OnboardingProfile,
} from "@/lib/agents/onboarding";
import { saveCurrentProfile } from "@/lib/supabase/profiles";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Sign in before saving your profile." }, { status: 401 });
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!input || typeof input !== "object") {
    return NextResponse.json({ error: "Profile data is required." }, { status: 400 });
  }

  const values = input as Record<string, unknown>;
  const profile: OnboardingProfile = {
    name: typeof values.name === "string" ? values.name.trim() : "",
    age: typeof values.age === "number" ? values.age : undefined,
    topic: typeof values.topic === "string" ? values.topic.trim() : "",
    field: typeof values.field === "string" ? values.field.trim() : "",
  };

  if (
    profile.name.length > 100 ||
    profile.topic.length > 200 ||
    (profile.field?.length ?? 0) > 200 ||
    !isOnboardingComplete(profile)
  ) {
    return NextResponse.json(
      { error: "Enter a name, a valid age, and a topic or target field to continue." },
      { status: 400 }
    );
  }

  try {
    const savedProfile = await saveCurrentProfile(profile);
    return NextResponse.json({ profile: savedProfile }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save profile.";
    const status = message === "Authentication is required." ? 401 : 503;
    return NextResponse.json({ error: message }, { status });
  }
}
