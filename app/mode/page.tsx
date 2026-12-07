import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isOnboardingComplete } from "@/lib/agents/onboarding";
import { getCurrentProfile } from "@/lib/supabase/profiles";

const modeCards = [
  {
    title: "Learn Anything",
    description: "Ask for help on a topic, work through concepts, and get practical coaching.",
    href: "/learn",
  },
  {
    title: "Interview Practice",
    description: "Run a mock interview for your target field and get structured feedback at the end.",
    href: "/interview",
  },
];

export default async function ModePage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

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
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-50">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">Mode selection</p>
        <h1 className="mt-4 text-4xl font-bold">Choose how you want to learn.</h1>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {modeCards.map((mode) => (
            <Link
              key={mode.title}
              href={mode.href}
              className="rounded-3xl border border-slate-800 bg-slate-900 p-6 transition hover:border-cyan-500/60 hover:bg-slate-800"
            >
              <h2 className="text-2xl font-semibold text-white">{mode.title}</h2>
              <p className="mt-3 text-slate-300">{mode.description}</p>
              <span className="mt-6 inline-flex rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950">
                Start session
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
