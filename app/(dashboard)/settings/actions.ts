"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = { ok: true } | { ok: false; error: string }

function toNumOrNull(v: FormDataEntryValue | null): number | null {
  if (v === null || v === "") return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export async function updateProfile(
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const display_name =
    String(formData.get("display_name") || "").trim() || null
  const height_cm = toNumOrNull(formData.get("height_cm"))
  const target_weight_kg = toNumOrNull(formData.get("target_weight_kg"))
  const daily_calorie_goal = toNumOrNull(formData.get("daily_calorie_goal"))
  const daily_water_ml_goal = toNumOrNull(formData.get("daily_water_ml_goal"))
  const daily_protein_goal_g = toNumOrNull(formData.get("daily_protein_goal_g"))
  const daily_carbs_goal_g = toNumOrNull(formData.get("daily_carbs_goal_g"))
  const daily_fat_goal_g = toNumOrNull(formData.get("daily_fat_goal_g"))

  const { error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        display_name,
        height_cm,
        target_weight_kg,
        daily_calorie_goal,
        daily_water_ml_goal,
        daily_protein_goal_g,
        daily_carbs_goal_g,
        daily_fat_goal_g,
      },
      { onConflict: "id" }
    )

  if (error) return { ok: false, error: error.message }
  revalidatePath("/", "layout")
  return { ok: true }
}
