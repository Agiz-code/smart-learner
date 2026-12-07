import Link from "next/link";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/app/onboarding/start/onboarding-form";
import { getCurrentProfile, type SavedProfile } from "@/lib/supabase/profiles";
import { isOnboardingComplete } from "@/lib/agents/onboarding";

export default async function OnboardingStartPage() {
  let profile: SavedProfile | null = null;
  let profileLoadError = false;

  try {
    profile = await getCurrentProfile();
  } catch {
    profileLoadError = true;
  }

  if (
    profile &&
    isOnboardingComplete({
      name: profile.name,
      age: profile.age,
      topic: profile.topic ?? "",
      field: profile.target_field ?? "",
    })
  ) {
    redirect("/mode");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-50">
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl shadow-slate-950/20">
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">Onboarding</p>
        <h1 className="mt-4 text-3xl font-bold">Tell us who you are and what you want to learn.</h1>
        <p className="mt-4 text-slate-300">
          We need your name, age, and the topic or field you want to focus on before you can start a tutoring or interview session.
        </p>

        {profileLoadError && (
          <p role="status" className="mt-6 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
            Profile storage is not ready. Apply the Supabase migration, activate Clerk&apos;s Supabase integration, and add Clerk as a Supabase third-party auth provider before saving.
          </p>
        )}

        <OnboardingForm profile={profile} />

        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex text-sm font-medium text-slate-400 underline underline-offset-4 hover:text-white"
          >
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
