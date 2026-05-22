import { Apple } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getProfile } from "@/lib/db/metrics"
import {
  getTodayMealEntries,
  getTodayNutrition,
  listFoods,
} from "@/lib/db/nutrition"
import { SectionHeader } from "@/components/dashboard/section-header"
import { AddMealDialog } from "./add-meal-dialog"
import { CreateFoodDialog } from "./create-food-dialog"
import { MealList, type MealEntryRow } from "./meal-list"

export default async function NutritionPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [profile, totals, entries, foods] = await Promise.all([
    getProfile(user.id),
    getTodayNutrition(user.id),
    getTodayMealEntries(user.id),
    listFoods(user.id),
  ])

  const goals = {
    kcal: profile?.daily_calorie_goal ?? 2200,
    protein: profile?.daily_protein_goal_g ?? 140,
    carbs: profile?.daily_carbs_goal_g ?? 250,
    fat: profile?.daily_fat_goal_g ?? 70,
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Apple}
        title="Nutrition"
        description="Yediklerini ekle, kalori ve makro dağılımını günlük takip et."
        action={
          <div className="flex gap-2">
            <CreateFoodDialog />
            <AddMealDialog foods={foods} />
          </div>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MacroBar label="Kalori" value={totals.kcal} goal={goals.kcal} unit="kcal" color="bg-lime-400" />
        <MacroBar label="Protein" value={totals.protein} goal={goals.protein} unit="g" color="bg-emerald-400" />
        <MacroBar label="Karb" value={totals.carbs} goal={goals.carbs} unit="g" color="bg-amber-400" />
        <MacroBar label="Yağ" value={totals.fat} goal={goals.fat} unit="g" color="bg-sky-400" />
      </section>

      <MealList entries={entries as MealEntryRow[]} />
    </div>
  )
}

function MacroBar({
  label,
  value,
  goal,
  unit,
  color,
}: {
  label: string
  value: number
  goal: number
  unit: string
  color: string
}) {
  const pct = goal > 0 ? Math.min((value / goal) * 100, 100) : 0
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <p className="text-xs uppercase tracking-wider text-zinc-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-zinc-50">
        {value}{" "}
        <span className="text-sm font-medium text-zinc-500">/ {goal} {unit}</span>
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-zinc-500">{Math.round(pct)}% — hedefe</p>
    </div>
  )
}
