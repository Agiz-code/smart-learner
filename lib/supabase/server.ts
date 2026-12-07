import { createClient } from "@supabase/supabase-js";
import { auth } from "@clerk/nextjs/server";

export async function createUserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    throw new Error("Supabase is not configured. Set its URL and publishable key.");
  }

  const { userId, getToken } = await auth();
  if (!userId) {
    throw new Error("Authentication is required.");
  }

  const token = await getToken();
  if (!token) {
    throw new Error("Clerk did not return a session token for Supabase access.");
  }

  const client = createClient(url, publishableKey, {
    accessToken: async () => token,
  });

  return { client, userId };
}
