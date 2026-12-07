import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { isOnboardingComplete } from "@/lib/agents/onboarding";
import { getCurrentProfile } from "@/lib/supabase/profiles";
import { LearnSession } from "@/app/learn/learn-session";

export default async function LearnPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  let profile;
  try {
    profile = await getCurrentProfile();
  } catch {
    redirect("/onboarding/start");
  }

  if (
    !profile ||
    !isOnboardingComplete({
      name: profile.name,
      age: profile.age,
      topic: profile.topic ?? "",
      field: profile.target_field ?? "",
    })
  ) {
    redirect("/onboarding/start");
  }

  return (
    <LearnSession
      defaultTopic={profile.topic ?? profile.target_field ?? ""}
      assistantId={process.env.NEXT_PUBLIC_VAPI_TUTOR_ASSISTANT_ID ?? ""}
    />
  );
}
