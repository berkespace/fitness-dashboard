import { createClient } from "@/lib/supabase/server"

export type DailyNutrition = {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

type FoodRef = {
  kcal_per_100g: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
}

function computeMacros(quantity: number, food: FoodRef) {
  const f = quantity / 100
  return {
    kcal: (Number(food.kcal_per_100g) || 0) * f,
    protein: (Number(food.protein_g) || 0) * f,
    carbs: (Number(food.carbs_g) || 0) * f,
    fat: (Number(food.fat_g) || 0) * f,
  }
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

  type Row = { quantity_g: number; foods: FoodRef | null }
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  for (const row of (data ?? []) as unknown as Row[]) {
    if (!row.foods) continue
    const m = computeMacros(Number(row.quantity_g), row.foods)
    total.kcal += m.kcal
    total.protein += m.protein
    total.carbs += m.carbs
    total.fat += m.fat
  }

  return {
    kcal: Math.round(total.kcal),
    protein: Math.round(total.protein),
    carbs: Math.round(total.carbs),
    fat: Math.round(total.fat),
  }
}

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

export async function getTodayMealEntries(
  userId: string
): Promise<MealEntryRow[]> {
  const supabase = await createClient()
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const { data } = await supabase
    .from("meal_entries")
    .select(
      "id, quantity_g, meal_type, eaten_at, foods(id, name, kcal_per_100g, protein_g, carbs_g, fat_g)"
    )
    .eq("user_id", userId)
    .gte("eaten_at", start.toISOString())
    .order("eaten_at", { ascending: true })

  return (data ?? []) as unknown as MealEntryRow[]
}

export function entryMacros(entry: MealEntryRow) {
  if (!entry.foods) return { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  return computeMacros(entry.quantity_g, entry.foods)
}

export type FoodItem = {
  id: string
  name: string
  kcal_per_100g: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  user_id: string | null
}

export async function listFoods(userId: string): Promise<FoodItem[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("foods")
    .select("id, name, kcal_per_100g, protein_g, carbs_g, fat_g, user_id")
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order("name", { ascending: true })
    .limit(200)
  return (data ?? []) as FoodItem[]
}
