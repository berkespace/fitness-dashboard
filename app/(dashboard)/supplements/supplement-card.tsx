"use client"

import { useTransition } from "react"
import { Check, Clock, Pause, Play, RotateCcw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  deleteSupplement,
  logTaken,
  toggleActive,
  undoLatest,
} from "./actions"
import type { Supplement } from "@/lib/db/supplements"

export function SupplementCard({
  supp,
  takenCount,
}: {
  supp: Supplement
  takenCount: number
}) {
  const [pending, startTransition] = useTransition()
  const target = supp.schedule_times?.length ?? 0
  const completed = target > 0 ? Math.min(takenCount, target) : takenCount

  function takeNow() {
    startTransition(async () => {
      const res = await logTaken(supp.id)
      if (!res.ok) toast.error(res.error)
      else toast.success("Tik atıldı")
    })
  }
  function undo() {
    startTransition(async () => {
      const res = await undoLatest(supp.id)
      if (!res.ok) toast.error(res.error)
      else toast.success("Geri alındı")
    })
  }
  function toggle() {
    startTransition(async () => {
      const res = await toggleActive(supp.id, !supp.active)
      if (!res.ok) toast.error(res.error)
    })
  }
  function remove() {
    if (!confirm("Bu takviyeyi sil?")) return
    startTransition(async () => {
      const res = await deleteSupplement(supp.id)
      if (!res.ok) toast.error(res.error)
      else toast.success("Silindi")
    })
  }

  return (
    <article
      className={
        "flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-5 " +
        (supp.active ? "" : "opacity-60")
      }
    >
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-zinc-50">
            {supp.name}
          </h3>
          {supp.dosage && (
            <p className="mt-0.5 text-xs text-zinc-500">{supp.dosage}</p>
          )}
        </div>
        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
          {supp.active ? "Aktif" : "Pasif"}
        </span>
      </header>

      {supp.schedule_times && supp.schedule_times.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {supp.schedule_times.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300"
            >
              <Clock className="h-3 w-3" /> {t.slice(0, 5)}
            </span>
          ))}
        </div>
      )}

      {supp.notes && (
        <p className="mt-3 line-clamp-2 text-xs text-zinc-500">{supp.notes}</p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <div className="flex-1">
          <p className="text-[10px] uppercase tracking-wider text-zinc-500">
            Bugün
          </p>
          <p className="mt-0.5 text-sm font-semibold text-zinc-100">
            {completed}{" "}
            <span className="text-xs font-normal text-zinc-500">
              / {target || "—"}
            </span>
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={takeNow}
            disabled={pending}
            className="inline-flex items-center gap-1 rounded-lg bg-lime-400 px-2.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
          >
            <Check className="h-3.5 w-3.5" /> Aldım
          </button>
          {takenCount > 0 && (
            <button
              type="button"
              onClick={undo}
              disabled={pending}
              aria-label="Geri al"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-zinc-800 pt-3 text-zinc-500">
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          aria-label={supp.active ? "Duraklat" : "Aktifleştir"}
          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
        >
          {supp.active ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={pending}
          aria-label="Sil"
          className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-zinc-800 hover:text-red-400 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  )
}
