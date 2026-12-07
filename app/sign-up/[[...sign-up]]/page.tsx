import { SignUp } from "@clerk/nextjs";
import { hasClerkConfig } from "@/lib/auth/clerk";

export default function SignUpPage() {
  if (!hasClerkConfig()) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16">
        <div className="max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-200">
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">Auth required</p>
          <h1 className="mt-3 text-2xl font-bold text-white">Set Clerk environment variables</h1>
          <p className="mt-3 text-sm text-slate-300">
            Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to enable real sign-up.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16">
      <SignUp routing="hash" signInUrl="/sign-in" />
    </main>
  );
}
