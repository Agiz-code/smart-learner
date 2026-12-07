import { createUserSupabaseClient } from "@/lib/supabase/server";

export type TranscriptTurn = {
  role: "user" | "assistant";
  text: string;
  timestamp: string;
};

export async function createLearnSession(topic: string) {
  return createSession(topic, "learn");
}

export async function createInterviewSession(field: string) {
  return createSession(field, "interview");
}

async function createSession(topic: string, mode: "learn" | "interview") {
  const { client, userId } = await createUserSupabaseClient();
  const { data, error } = await client
    .from("sessions")
    .insert({ user_id: userId, mode, topic: topic.trim(), status: "in_progress" })
    .select("id, topic, started_at")
    .single();

  if (error) throw new Error(`Could not create session: ${error.message}`);

  const transcript = await client.from("transcripts").insert({
    session_id: data.id,
    user_id: userId,
    content: [],
  });

  if (transcript.error) {
    await client
      .from("sessions")
      .update({ status: "interrupted", ended_at: new Date().toISOString() })
      .eq("id", data.id)
      .eq("user_id", userId);
    throw new Error(`Could not initialize transcript: ${transcript.error.message}`);
  }

  return data;
}

export async function persistLearnTranscript(sessionId: string, turns: TranscriptTurn[]) {
  const { client, userId } = await createUserSupabaseClient();
  const { error } = await client
    .from("transcripts")
    .upsert(
      { session_id: sessionId, user_id: userId, content: turns },
      { onConflict: "session_id" }
    );

  if (error) throw new Error(`Could not save transcript: ${error.message}`);
}

export async function finishLearnSession(
  sessionId: string,
  turns: TranscriptTurn[],
  status: "complete" | "interrupted"
) {
  const { client, userId } = await createUserSupabaseClient();
  const transcript = await client
    .from("transcripts")
    .upsert(
      { session_id: sessionId, user_id: userId, content: turns },
      { onConflict: "session_id" }
    );

  if (transcript.error) throw new Error(`Could not save transcript: ${transcript.error.message}`);

  const session = await client
    .from("sessions")
    .update({ status, ended_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("user_id", userId);

  if (session.error) throw new Error(`Could not finish learning session: ${session.error.message}`);
}
