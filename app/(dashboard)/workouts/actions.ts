"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string }

type ProgramItemInput = {
  exercise_id: string
  target_sets?: number | null
  target_reps?: number | null
  target_duration_sec?: number | null
}

export async function createProgram(input: {
  name: string
  description?: string
  scheduled_for?: string
  scheduled_time?: string
  items: ProgramItemInput[]
}): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  if (!input.name.trim()) return { ok: false, error: "Program adı gerekli." }
  if (input.items.length === 0)
    return { ok: false, error: "En az bir egzersiz ekle." }

  const { data: program, error } = await supabase
    .from("workout_programs")
    .insert({
      user_id: user.id,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      scheduled_for: input.scheduled_for || null,
      scheduled_time: input.scheduled_time || null,
    })
    .select("id")
    .single()

  if (error || !program) {
    return { ok: false, error: error?.message ?? "Program kaydedilemedi." }
  }

  const itemRows = input.items.map((it, i) => ({
    program_id: program.id,
    exercise_id: it.exercise_id,
    target_sets: it.target_sets ?? null,
    target_reps: it.target_reps ?? null,
    target_duration_sec: it.target_duration_sec ?? null,
    order_index: i,
  }))

  const { error: itemErr } = await supabase
    .from("workout_program_items")
    .insert(itemRows)

  if (itemErr) {
    await supabase.from("workout_programs").delete().eq("id", program.id)
    return { ok: false, error: itemErr.message }
  }

  revalidatePath("/workouts")
  revalidatePath("/")
  return { ok: true, id: program.id }
}

export async function deleteProgram(id: string): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase.from("workout_programs").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/workouts")
  revalidatePath("/")
  return { ok: true }
}

export async function setProgramStatus(
  id: string,
  status: "planned" | "done" | "skipped"
): Promise<ActionResult> {
  const supabase = await createClient()
  const { error } = await supabase
    .from("workout_programs")
    .update({ status })
    .eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/workouts")
  revalidatePath("/")
  return { ok: true }
}

export async function logWorkout(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: "Önce giriş yap." }

  const exerciseId = String(formData.get("exercise_id") || "")
  if (!exerciseId) return { ok: false, error: "Egzersiz seç." }

  const num = (k: string) => {
    const v = formData.get(k)
    if (v === null || v === "") return null
    const n = Number(v)
    return Number.isFinite(n) ? n : null
  }

  const { error } = await supabase.from("workout_logs").insert({
    user_id: user.id,
    program_id: String(formData.get("program_id") || "") || null,
    exercise_id: exerciseId,
    sets: num("sets"),
    reps: num("reps"),
    weight_kg: num("weight_kg"),
    duration_sec: num("duration_sec"),
    notes: String(formData.get("notes") || "").trim() || null,
  })

  if (error) return { ok: false, error: error.message }
  revalidatePath("/workouts")
  return { ok: true }
}
