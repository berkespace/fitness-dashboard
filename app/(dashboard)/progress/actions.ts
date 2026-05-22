"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = { ok: true } | { ok: false; error: string }

function toNumberOrNull(v: FormDataEntryValue | null): number | null {
  if (v === null || v === "") return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export async function addMetric(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const weight = toNumberOrNull(formData.get("weight_kg"))
  const hr = toNumberOrNull(formData.get("heart_rate_bpm"))
  const hyd = toNumberOrNull(formData.get("hydration_ml"))
  const bc = toNumberOrNull(formData.get("blood_cells_estimate"))
  const notes = String(formData.get("notes") || "").trim() || null
  const recordedAtStr = String(formData.get("recorded_at") || "").trim()

  if (
    weight === null &&
    hr === null &&
    hyd === null &&
    bc === null
  ) {
    return { ok: false, error: "En az bir değer gir." }
  }

  const { error } = await supabase.from("body_metrics").insert({
    user_id: user.id,
    weight_kg: weight,
    heart_rate_bpm: hr,
    hydration_ml: hyd,
    blood_cells_estimate: bc,
    notes,
    recorded_at: recordedAtStr ? new Date(recordedAtStr).toISOString() : new Date().toISOString(),
  })

  if (error) return { ok: false, error: error.message }
  revalidatePath("/progress")
  revalidatePath("/")
  return { ok: true }
}

export async function deleteMetric(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase.from("body_metrics").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/progress")
  revalidatePath("/")
  return { ok: true }
}
