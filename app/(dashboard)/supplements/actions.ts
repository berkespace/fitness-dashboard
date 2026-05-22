"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function createSupplement(
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const name = String(formData.get("name") || "").trim()
  if (!name) return { ok: false, error: "İsim gerekli." }
  const dosage = String(formData.get("dosage") || "").trim() || null
  const notes = String(formData.get("notes") || "").trim() || null

  const rawTimes = String(formData.get("schedule_times") || "").trim()
  const schedule_times = rawTimes
    ? rawTimes
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : []

  const { error } = await supabase.from("supplements").insert({
    user_id: user.id,
    name,
    dosage,
    schedule_times,
    notes,
  })

  if (error) return { ok: false, error: error.message }
  revalidatePath("/supplements")
  return { ok: true }
}

export async function logTaken(supplementId: string): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const { error } = await supabase.from("supplement_logs").insert({
    user_id: user.id,
    supplement_id: supplementId,
  })
  if (error) return { ok: false, error: error.message }
  revalidatePath("/supplements")
  return { ok: true }
}

export async function undoLatest(
  supplementId: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  const { data: latest } = await supabase
    .from("supplement_logs")
    .select("id")
    .eq("supplement_id", supplementId)
    .gte("taken_at", start.toISOString())
    .order("taken_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!latest) return { ok: true }
  const { error } = await supabase
    .from("supplement_logs")
    .delete()
    .eq("id", latest.id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/supplements")
  return { ok: true }
}

export async function toggleActive(
  id: string,
  active: boolean
): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase
    .from("supplements")
    .update({ active })
    .eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/supplements")
  return { ok: true }
}

export async function deleteSupplement(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase.from("supplements").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/supplements")
  return { ok: true }
}
