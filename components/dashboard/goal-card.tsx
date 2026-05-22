import { ChevronRight } from "lucide-react"
import type { ProgramWithItems } from "@/lib/db/workouts"

export function GoalCard({ programs }: { programs: ProgramWithItems[] }) {
  const flat = programs.flatMap((p) =>
    p.items.map((it) => ({
      programName: p.name,
      exerciseName: it.exercises?.name ?? "Exercise",
      sets: it.target_sets,
      reps: it.target_reps,
      duration: it.target_duration_sec,
    }))
  )

  if (flat.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-zinc-100">
          Fitness Goal Building
        </h3>
        <p className="mt-1 text-xs text-zinc-500">Your fitness:</p>
        <div className="mt-6 flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 text-center">
          <p className="text-sm text-zinc-400">Bugün için plan yok</p>
          <p className="mt-1 text-xs text-zinc-600">
            Workouts sayfasından program ekle
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <h3 className="text-sm font-semibold text-zinc-100">
        Fitness Goal Building
      </h3>
      <p className="mt-1 text-xs text-zinc-500">Your fitness:</p>

      <ul className="mt-4 space-y-3">
        {flat.slice(0, 4).map((g, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/40 p-3"
          >
            <div className="flex h-10 w-10 flex-col items-center justify-center rounded-lg bg-zinc-800 text-zinc-100">
              <span className="text-sm font-semibold leading-none">
                {g.sets ?? "—"}
              </span>
              <span className="text-[10px] uppercase text-zinc-500">sets</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-100">
                {g.exerciseName}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {g.reps ? `${g.reps} reps` : g.duration ? `${g.duration}s` : g.programName}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-zinc-600" />
          </li>
        ))}
      </ul>
    </div>
  )
}
