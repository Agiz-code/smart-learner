import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const sessionRows = [
  { id: "S-101", mode: "Learn Anything", topic: "Product strategy", status: "Complete" },
  { id: "S-102", mode: "Interview Practice", topic: "Software engineering", status: "Reviewed" },
  { id: "S-103", mode: "Learn Anything", topic: "Design systems", status: "Saved" },
];

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-50">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">Dashboard</p>
            <h1 className="mt-2 text-4xl font-bold">Your learning history</h1>
          </div>
          <button className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900">
            Edit profile
          </button>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-800 text-slate-300">
              <tr>
                <th className="px-5 py-4 font-medium">Session</th>
                <th className="px-5 py-4 font-medium">Mode</th>
                <th className="px-5 py-4 font-medium">Topic / field</th>
                <th className="px-5 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {sessionRows.map((row) => (
                <tr key={row.id} className="border-t border-slate-800 text-slate-200">
                  <td className="px-5 py-4">{row.id}</td>
                  <td className="px-5 py-4">{row.mode}</td>
                  <td className="px-5 py-4">{row.topic}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300">
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
