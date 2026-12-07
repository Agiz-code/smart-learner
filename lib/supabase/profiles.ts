import type { OnboardingProfile } from "@/lib/agents/onboarding";
import { createUserSupabaseClient } from "@/lib/supabase/server";

export type SavedProfile = {
  user_id: string;
  name: string;
  age: number;
  topic: string | null;
  target_field: string | null;
  created_at: string;
  updated_at: string;
};

export async function getCurrentProfile() {
  const { client, userId } = await createUserSupabaseClient();
  const { data, error } = await client
    .from("profiles")
    .select("user_id, name, age, topic, target_field, created_at, updated_at")
    .eq("user_id", userId)
    .maybeSingle<SavedProfile>();

  if (error) {
    throw new Error(`Could not load your profile: ${error.message}`);
  }

  return data;
}

export async function saveCurrentProfile(profile: OnboardingProfile) {
  const { client, userId } = await createUserSupabaseClient();
  const { data, error } = await client
    .from("profiles")
    .upsert(
      {
        user_id: userId,
        name: profile.name.trim(),
        age: profile.age,
        topic: profile.topic.trim() || null,
        target_field: profile.field?.trim() || null,
      },
      { onConflict: "user_id" }
    )
    .select("user_id, name, age, topic, target_field, created_at, updated_at")
    .single<SavedProfile>();

  if (error) {
    throw new Error(`Could not save your profile: ${error.message}`);
  }

  return data;
}
