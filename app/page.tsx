import Link from "next/link";
import { Show } from "@clerk/nextjs";

const lessonPath = ["Set a goal", "Learn by talking", "Practice what sticks"];
const modes = [
  {
    number: "01",
    title: "Learn anything",
    description: "Turn a topic into a focused voice lesson with examples and active recall.",
    href: "/mode",
    label: "Start learning",
    tone: "cyan",
  },
  {
    number: "02",
    title: "Practice interviews",
    description: "Build confidence with realistic questions and constructive feedback.",
    href: "/mode",
    label: "Explore practice",
    tone: "lime",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f4f3ed] text-[#172221]">
      <section className="relative border-b border-[#d8dbd2]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_82%_20%,rgba(124,207,191,0.35),transparent_34%),linear-gradient(135deg,#f4f3ed_0%,#e9eee5_56%,#ddebe3_100%)]" />
        <div className="relative mx-auto grid min-h-147.5 max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-[1fr_0.85fr] lg:px-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#187567]">Your voice-first learning companion</p>
            <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-[1.02] sm:text-6xl">
              Make curiosity a daily practice.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-[#53615c]">
              Learn a new subject or rehearse your next interview through natural conversation with a focused, supportive coach.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/onboarding/start" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#176e62] px-6 text-sm font-semibold text-white transition hover:bg-[#10564d]">
                Build my learning plan
              </Link>
              <Show when="signed-out">
                <Link href="/sign-in" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#aebdb4] px-6 text-sm font-semibold text-[#263b35] transition hover:bg-white/70">
                  Sign in
                </Link>
              </Show>
              <Show when="signed-in">
                <Link href="/dashboard" className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#aebdb4] px-6 text-sm font-semibold text-[#263b35] transition hover:bg-white/70">
                  Your dashboard
                </Link>
              </Show>
            </div>
            <p className="mt-5 text-xs text-[#66736d]">A tutor and coach for every age. No companion-style intimacy.</p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-[#176e62]/20" />
            <div className="relative rounded-4xl border border-white/80 bg-[#fbfcf7]/90 p-6 shadow-[0_24px_70px_rgba(31,65,54,0.13)] backdrop-blur">
              <div className="flex items-center justify-between border-b border-[#e0e5dc] pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#789087]">A lesson, in motion</p>
                  <h2 className="mt-1 text-xl font-semibold">Product strategy</h2>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d8eee7] text-[#176e62]" aria-label="Voice session active">
                  <span className="flex items-center gap-1">
                    <i className="h-3 w-1 rounded-full bg-current" />
                    <i className="h-5 w-1 rounded-full bg-current" />
                    <i className="h-3 w-1 rounded-full bg-current" />
                  </span>
                </span>
              </div>
              <div className="space-y-4 py-6">
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#edf0e9] px-4 py-3 text-sm leading-6 text-[#43534d]">
                  Let’s start with a real example. What problem are your customers trying to solve?
                </div>
                <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-[#176e62] px-4 py-3 text-sm leading-6 text-white">
                  They need a faster way to understand which features matter most.
                </div>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#edf0e9] px-4 py-3 text-sm leading-6 text-[#43534d]">
                  Great. That gives us a useful starting hypothesis to test.
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-[#e0e5dc] pt-4 text-xs text-[#718079]">
                <span>Guided practice</span>
                <span>Voice session · 04:12</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#187567]">Choose a direction</p>
            <h2 className="mt-3 text-3xl font-semibold">Small steps. Real progress.</h2>
          </div>
          <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#64716a]">
            {lessonPath.map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#188374]">0{index + 1}</span>{step}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {modes.map((mode) => (
            <article key={mode.number} className={`flex min-h-56 flex-col justify-between border-t-2 ${mode.tone === "cyan" ? "border-[#188374]" : "border-[#9b8e30]"} bg-white/65 p-6`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[#78847e]">{mode.number}</p>
                  <h3 className="mt-3 text-2xl font-semibold">{mode.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-[#596761]">{mode.description}</p>
                </div>
                <span className={`mt-1 h-3 w-3 shrink-0 rounded-full ${mode.tone === "cyan" ? "bg-[#188374]" : "bg-[#9b8e30]"}`} />
              </div>
              <Link href={mode.href} className="mt-6 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#176e62] hover:text-[#103f38]">
                {mode.label}<span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
