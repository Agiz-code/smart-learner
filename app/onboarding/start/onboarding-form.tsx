"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { SavedProfile } from "@/lib/supabase/profiles";

type OnboardingFormProps = {
  profile: SavedProfile | null;
};

export function OnboardingForm({ profile }: OnboardingFormProps) {
  const router = useRouter();
  const [name, setName] = useState(profile?.name ?? "");
  const [age, setAge] = useState(profile?.age ? String(profile.age) : "");
  const [topic, setTopic] = useState(profile?.topic ?? "");
  const [field, setField] = useState(profile?.target_field ?? "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, age: Number(age), topic, field }),
      });
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "Unable to save your profile.");
      }

      router.replace("/mode");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save your profile. Try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <label className="block text-sm font-medium text-slate-200">
        Your name
        <input
          autoComplete="given-name"
          maxLength={100}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 block w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
        />
      </label>

      <label className="block text-sm font-medium text-slate-200">
        Age
        <input
          type="number"
          min={1}
          max={120}
          required
          value={age}
          onChange={(event) => setAge(event.target.value)}
          className="mt-2 block w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
        />
        <span className="mt-2 block text-xs font-normal text-slate-400">
          Used only for age-appropriate coaching and product guardrails.
        </span>
      </label>

      <label className="block text-sm font-medium text-slate-200">
        Topic you want to learn
        <input
          maxLength={200}
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          placeholder="For example, product strategy"
          className="mt-2 block w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
        />
      </label>

      <label className="block text-sm font-medium text-slate-200">
        Interview field or target role
        <input
          maxLength={200}
          value={field}
          onChange={(event) => setField(event.target.value)}
          placeholder="For example, software engineering"
          className="mt-2 block w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
        />
        <span className="mt-2 block text-xs font-normal text-slate-400">
          Add at least one topic or field.
        </span>
      </label>

      {error && (
        <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSaving}
        className="w-full rounded-full bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-wait disabled:opacity-60"
      >
        {isSaving ? "Saving profile..." : profile ? "Save and continue" : "Save profile and continue"}
      </button>
    </form>
  );
}
