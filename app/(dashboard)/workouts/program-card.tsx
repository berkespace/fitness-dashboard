"use client"

import { useTransition } from "react"
import { CheckCircle2, Trash2, XCircle, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { deleteProgram, setProgramStatus } from "./actions"
import type { ProgramWithItems } from "@/lib/db/workouts"

const STATUS_STYLE: Record<string, string> = {
  planned: "bg-lime-400/15 text-lime-300",
  done: "bg-emerald-500/15 text-emerald-300",
  skipped: "bg-zinc-700/40 text-zinc-400",
}

function formatDate(date: string | null, time: string | null) {
  if (!date) return "Planlanmadı"
  const d = new Date(date + (time ? `T${time}` : "T00:00:00"))
  return d.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
  })
}

export function ProgramCard({ program }: { program: ProgramWithItems }) {
  const [pending, startTransition] = useTransition()

  function mark(status: "done" | "skipped" | "planned") {
    startTransition(async () => {
      const res = await setProgramStatus(program.id, status)
      if (!res.ok) toast.error(res.error)
      else toast.success("Durum güncellendi")
    })
  }
  function remove() {
    if (!confirm("Bu programı silmek istediğinden emin misin?")) return
    startTransition(async () => {
      const res = await deleteProgram(program.id)
      if (!res.ok) toast.error(res.error)
      else toast.success("Silindi")
    })
  }

  return (
    <article className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-zinc-50">
            {program.name}
          </h3>
          {program.description && (
            <p className="mt-0.5 truncate text-xs text-zinc-500">
              {program.description}
            </p>
          )}
        </div>
        <span
          className={
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider " +
            (STATUS_STYLE[program.status] ?? STATUS_STYLE.planned)
          }
        >
          {program.status}
        </span>
      </header>

      <p className="mt-3 text-xs text-zinc-400">
        {formatDate(program.scheduled_for, program.scheduled_time)}
      </p>

      <ul className="mt-4 flex-1 space-y-1.5">
        {program.items.slice(0, 5).map((it) => (
          <li
            key={it.id}
            className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/40 px-3 py-1.5 text-xs text-zinc-300"
          >
            <span className="truncate">{it.exercises?.name ?? "—"}</span>
            <span className="ml-auto text-zinc-500">
              {it.target_sets ? `${it.target_sets}×` : ""}
              {it.target_reps ?? ""}
              {it.target_duration_sec ? `${it.target_duration_sec}s` : ""}
            </span>
          </li>
        ))}
        {program.items.length > 5 && (
          <li className="text-center text-[10px] text-zinc-500">
            +{program.items.length - 5} daha
          </li>
        )}
      </ul>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3">
        {program.status !== "done" ? (
          <button
            type="button"
            onClick={() => mark("done")}
            disabled={pending}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Bitti
          </button>
        ) : (
          <button
            type="button"
            onClick={() => mark("planned")}
            disabled={pending}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Geri al
          </button>
        )}
        {program.status !== "skipped" && (
          <button
            type="button"
            onClick={() => mark("skipped")}
            disabled={pending}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-400 hover:bg-zinc-700 disabled:opacity-50"
          >
            <XCircle className="h-3.5 w-3.5" /> Atla
          </button>
        )}
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          aria-label="Sil"
          className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-red-400 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  )
}
