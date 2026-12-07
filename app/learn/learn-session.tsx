"use client";

import Vapi from "@vapi-ai/web";
import { useEffect, useRef, useState } from "react";
import type { TranscriptTurn } from "@/lib/supabase/sessions";

type LearnSessionProps = {
  defaultTopic: string;
  assistantId: string;
};

type CallStatus = "idle" | "connecting" | "active" | "saving" | "error";

type VapiMessage = {
  type?: string;
  role?: string;
  transcriptType?: string;
  transcript?: string;
  message?: { role?: string; content?: unknown };
};

export function LearnSession({ defaultTopic, assistantId }: LearnSessionProps) {
  const [topic, setTopic] = useState(defaultTopic);
  const [status, setStatus] = useState<CallStatus>("idle");
  const [turns, setTurns] = useState<TranscriptTurn[]>([]);
  const [error, setError] = useState("");
  const [volume, setVolume] = useState(0);
  const vapiRef = useRef<Vapi | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const turnsRef = useRef<TranscriptTurn[]>([]);
  const saveTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearInterval(saveTimerRef.current);
      if (vapiRef.current) void vapiRef.current.stop();
    };
  }, []);

  async function saveTranscript(finished: boolean, finalStatus: "complete" | "interrupted" = "complete") {
    const sessionId = sessionIdRef.current;
    if (!sessionId) return;

    const response = await fetch(`/api/sessions/${sessionId}/transcript`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ turns: turnsRef.current, finished, status: finalStatus }),
      keepalive: finished,
    });

    if (!response.ok) {
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(result.error ?? "Transcript could not be saved.");
    }
  }

  function appendMessage(message: VapiMessage) {
    if (message.type !== "transcript" || message.transcriptType !== "final") return;
    if (!message.transcript?.trim()) return;

    const role = message.role === "assistant" ? "assistant" : message.role === "user" ? "user" : null;
    if (!role) return;

    setTurns((current) => {
      const next: TranscriptTurn[] = [
        ...current,
        { role, text: message.transcript!.trim(), timestamp: new Date().toISOString() },
      ];
      turnsRef.current = next;
      return next;
    });
  }

  async function startSession() {
    setError("");
    if (!assistantId) {
      setError("Add NEXT_PUBLIC_VAPI_TUTOR_ASSISTANT_ID to configure the tutor assistant.");
      setStatus("error");
      return;
    }

    setStatus("connecting");
    setTurns([]);
    turnsRef.current = [];
    finishedRef.current = false;

    try {
      const sessionResponse = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const sessionResult = (await sessionResponse.json()) as {
        session?: { id: string };
        error?: string;
      };
      if (!sessionResponse.ok || !sessionResult.session) {
        throw new Error(sessionResult.error ?? "Could not create a learning session.");
      }
      sessionIdRef.current = sessionResult.session.id;

      const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
      if (!publicKey) throw new Error("Add NEXT_PUBLIC_VAPI_PUBLIC_KEY to configure voice sessions.");

      const vapi = new Vapi(publicKey);
      vapiRef.current = vapi;
      vapi.on("call-start", () => setStatus("active"));
      vapi.on("call-end", () => {
        if (saveTimerRef.current) clearInterval(saveTimerRef.current);
        if (!finishedRef.current) {
          finishedRef.current = true;
          setStatus("saving");
          void saveTranscript(true, "interrupted")
            .then(() => setStatus("idle"))
            .catch((saveError: unknown) => {
              setError(saveError instanceof Error ? saveError.message : "Transcript could not be saved.");
              setStatus("error");
            });
        }
      });
      vapi.on("message", appendMessage);
      vapi.on("local-volume-level", setVolume);
      vapi.on("error", (callError) => {
        setError(callError instanceof Error ? callError.message : "Voice session failed.");
        setStatus("error");
      });

      await vapi.start(assistantId, {
        variableValues: { topic },
      });
      saveTimerRef.current = setInterval(() => {
        void saveTranscript(false).catch((saveError: unknown) => {
          setError(saveError instanceof Error ? saveError.message : "Transcript could not be saved.");
        });
      }, 10000);
    } catch (startError) {
      const sessionId = sessionIdRef.current;
      if (sessionId) {
        await saveTranscript(true, "interrupted").catch(() => undefined);
      }
      setError(startError instanceof Error ? startError.message : "Could not start voice session.");
      setStatus("error");
      if (vapiRef.current) {
        await vapiRef.current.stop().catch(() => undefined);
        vapiRef.current = null;
      }
    }
  }

  async function endSession() {
    if (!vapiRef.current) return;
    finishedRef.current = true;
    setStatus("saving");
    if (saveTimerRef.current) clearInterval(saveTimerRef.current);

    try {
      await vapiRef.current.stop();
      await saveTranscript(true);
      setStatus("idle");
    } catch (stopError) {
      setError(stopError instanceof Error ? stopError.message : "Could not end the session cleanly.");
      setStatus("error");
    } finally {
      vapiRef.current = null;
    }
  }

  const isCalling = status === "connecting" || status === "active" || status === "saving";

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-50">
      <section className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">Learn Anything</p>
            <h1 className="mt-3 text-4xl font-bold">A focused voice lesson</h1>
            <p className="mt-3 text-slate-300">Choose a topic, then talk through examples and questions with your tutor.</p>
          </div>

          <label className="block text-sm font-medium text-slate-200">
            Learning topic
            <input
              value={topic}
              maxLength={200}
              disabled={isCalling}
              onChange={(event) => setTopic(event.target.value)}
              className="mt-2 block w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-60"
            />
          </label>

          <button
            type="button"
            disabled={status === "connecting" || status === "saving" || !topic.trim()}
            onClick={isCalling ? endSession : startSession}
            className={`w-full rounded-full px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              isCalling ? "bg-rose-400 text-slate-950 hover:bg-rose-300" : "bg-cyan-500 text-slate-950 hover:bg-cyan-400"
            }`}
          >
            {status === "connecting" ? "Connecting..." : status === "saving" ? "Saving session..." : isCalling ? "End session" : "Start voice lesson"}
          </button>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </p>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Session status</span>
              <span className="text-sm font-medium capitalize text-white">{status}</span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-cyan-400 transition-[width]" style={{ width: `${Math.max(4, volume * 100)}%` }} />
            </div>
            <p className="mt-3 text-xs text-slate-400">Microphone activity</p>
          </div>
        </div>

        <section className="min-h-112 rounded-3xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-semibold">Live transcript</h2>
              <p className="mt-1 text-xs text-slate-400">Saved periodically to your session history</p>
            </div>
            <span className="text-sm tabular-nums text-slate-400">{turns.length} turns</span>
          </div>
          <div className="mt-5 space-y-4">
            {turns.length === 0 ? (
              <p className="text-sm text-slate-400">Transcript entries will appear here after you start speaking.</p>
            ) : (
              turns.map((turn, index) => (
                <article key={`${turn.timestamp}-${index}`} className={`max-w-[90%] rounded-2xl px-4 py-3 ${turn.role === "user" ? "ml-auto bg-cyan-500/15 text-cyan-50" : "bg-slate-800 text-slate-100"}`}>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">{turn.role === "user" ? "You" : "Tutor"}</p>
                  <p className="whitespace-pre-wrap text-sm leading-6">{turn.text}</p>
                </article>
              ))
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
