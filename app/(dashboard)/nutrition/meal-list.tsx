"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import { deleteMealEntry } from "./actions"

export type MealEntryRow = {
  id: string
  quantity_g: number
  meal_type: "breakfast" | "lunch" | "dinner" | "snack"
  eaten_at: string
  foods: {
    id: string
    name: string
    kcal_per_100g: number | null
    protein_g: number | null
    carbs_g: number | null
    fat_g: number | null
  } | null
}

function entryMacros(entry: MealEntryRow) {
  if (!entry.foods) return { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  const f = entry.quantity_g / 100
  return {
    kcal: (Number(entry.foods.kcal_per_100g) || 0) * f,
    protein: (Number(entry.foods.protein_g) || 0) * f,
    carbs: (Number(entry.foods.carbs_g) || 0) * f,
    fat: (Number(entry.foods.fat_g) || 0) * f,
  }
}

const MEAL_LABEL: Record<MealEntryRow["meal_type"], string> = {
  breakfast: "Kahvaltı",
  lunch: "Öğle",
  dinner: "Akşam",
  snack: "Atıştırma",
}

export function MealList({ entries }: { entries: MealEntryRow[] }) {
  const groups: Record<MealEntryRow["meal_type"], MealEntryRow[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  }
  for (const e of entries) groups[e.meal_type].push(e)

  if (entries.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 text-sm text-zinc-500">
        Bugün için kayıt yok. Sağ üstten yemek ekle.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {(Object.keys(groups) as Array<MealEntryRow["meal_type"]>).map(
        (type) =>
          groups[type].length > 0 && (
            <section
              key={type}
              className="rounded-2xl border border-zinc-800 bg-zinc-900"
            >
              <header className="border-b border-zinc-800 px-5 py-3">
                <h3 className="text-sm font-semibold text-zinc-100">
                  {MEAL_LABEL[type]}
                </h3>
              </header>
              <ul className="divide-y divide-zinc-800">
                {groups[type].map((e) => (
                  <Row key={e.id} entry={e} />
                ))}
              </ul>
            </section>
          )
      )}
    </div>
  )
}

function Row({ entry }: { entry: MealEntryRow }) {
  const [pending, startTransition] = useTransition()
  const macros = entryMacros(entry)

  function onDelete() {
    startTransition(async () => {
      const res = await deleteMealEntry(entry.id)
      if (!res.ok) toast.error(res.error)
      else toast.success("Silindi")
    })
  }

  return (
    <li className="flex items-center gap-4 px-5 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-zinc-100">
          {entry.foods?.name ?? "Yemek"}
        </p>
        <p className="text-xs text-zinc-500">{entry.quantity_g} g</p>
      </div>
      <div className="hidden gap-4 text-xs text-zinc-400 sm:flex">
        <span>{macros.kcal.toFixed(0)} kcal</span>
        <span>{macros.protein.toFixed(1)}p</span>
        <span>{macros.carbs.toFixed(1)}c</span>
        <span>{macros.fat.toFixed(1)}f</span>
      </div>
      <button
        type="button"
        onClick={onDelete}
        disabled={pending}
        aria-label="Sil"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-red-400 disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  )
}
