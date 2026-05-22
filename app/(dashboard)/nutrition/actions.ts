"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function addMealEntry(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const foodId = String(formData.get("food_id") || "")
  const quantity = Number(formData.get("quantity_g") || 0)
  const mealType = String(formData.get("meal_type") || "snack")

  if (!foodId) return { ok: false, error: "Yemek seç." }
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { ok: false, error: "Geçerli bir miktar gir." }
  }

  const { error } = await supabase.from("meal_entries").insert({
    user_id: user.id,
    food_id: foodId,
    quantity_g: quantity,
    meal_type: mealType,
  })

  if (error) return { ok: false, error: error.message }
  revalidatePath("/nutrition")
  revalidatePath("/")
  return { ok: true }
}

export async function createFood(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const name = String(formData.get("name") || "").trim()
  if (!name) return { ok: false, error: "İsim gerekli." }

  const kcal = Number(formData.get("kcal_per_100g") || 0)
  const protein = Number(formData.get("protein_g") || 0)
  const carbs = Number(formData.get("carbs_g") || 0)
  const fat = Number(formData.get("fat_g") || 0)

  const { error } = await supabase.from("foods").insert({
    user_id: user.id,
    name,
    kcal_per_100g: kcal,
    protein_g: protein,
    carbs_g: carbs,
    fat_g: fat,
  })

  if (error) return { ok: false, error: error.message }
  revalidatePath("/nutrition")
  return { ok: true }
}

export async function deleteMealEntry(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase.from("meal_entries").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/nutrition")
  revalidatePath("/")
  return { ok: true }
}
