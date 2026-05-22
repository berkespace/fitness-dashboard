import { Clock } from "lucide-react"
import type { Program } from "@/lib/db/workouts"

function formatRange(date: string | null, time: string | null) {
  if (!date) return "—"
  const d = new Date(date + (time ? `T${time}` : "T00:00:00"))
  const hh = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
  return time ? hh : d.toLocaleDateString()
}

function bandFor(name: string) {
  const palette = [
    "bg-lime-400/15 text-lime-300",
    "bg-emerald-400/15 text-emerald-300",
    "bg-amber-400/15 text-amber-300",
    "bg-sky-400/15 text-sky-300",
    "bg-fuchsia-400/15 text-fuchsia-300",
  ]
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return palette[h % palette.length]
}

export function ActivityTable({ programs }: { programs: Program[] }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <h3 className="text-sm font-semibold text-zinc-100">
          Recommended activity
        </h3>
        <span className="text-xs text-zinc-500">Önümüzdeki 7 gün</span>
      </div>

      {programs.length === 0 ? (
        <div className="flex h-40 flex-col items-center justify-center text-center">
          <p className="text-sm text-zinc-400">Planlı antrenman yok</p>
          <p className="mt-1 text-xs text-zinc-600">
            Workouts sayfasından bir program oluştur
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-800">
          {programs.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-4 px-5 py-3 hover:bg-zinc-900/60"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-semibold ${bandFor(
                  p.name
                )}`}
              >
                {p.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-100">
                  {p.name}
                </p>
                {p.description && (
                  <p className="truncate text-xs text-zinc-500">
                    {p.description}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                {formatRange(p.scheduled_for, p.scheduled_time)}
              </div>
              <span
                className={
                  "rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider " +
                  (p.status === "done"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : p.status === "skipped"
                    ? "bg-zinc-700/40 text-zinc-400"
                    : "bg-lime-400/15 text-lime-300")
                }
              >
                {p.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
