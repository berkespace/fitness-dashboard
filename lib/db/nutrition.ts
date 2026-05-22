import { createClient } from "@/lib/supabase/server"

export type DailyNutrition = {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export async function getTodayNutrition(userId: string): Promise<DailyNutrition> {
  const supabase = await createClient()
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const { data } = await supabase
    .from("meal_entries")
    .select("quantity_g, foods(kcal_per_100g, protein_g, carbs_g, fat_g)")
    .eq("user_id", userId)
    .gte("eaten_at", start.toISOString())

  let kcal = 0
  let protein = 0
  let carbs = 0
  let fat = 0

  type Row = {
    quantity_g: number
    foods:
      | {
          kcal_per_100g: number | null
          protein_g: number | null
          carbs_g: number | null
          fat_g: number | null
        }
      | null
  }
  for (const row of (data ?? []) as unknown as Row[]) {
    if (!row.foods) continue
    const factor = Number(row.quantity_g) / 100
    kcal += (Number(row.foods.kcal_per_100g) || 0) * factor
    protein += (Number(row.foods.protein_g) || 0) * factor
    carbs += (Number(row.foods.carbs_g) || 0) * factor
    fat += (Number(row.foods.fat_g) || 0) * factor
  }

  return {
    kcal: Math.round(kcal),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fat: Math.round(fat),
  }
}
