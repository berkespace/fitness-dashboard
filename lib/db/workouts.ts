import { createClient } from "@/lib/supabase/server"

export type Program = {
  id: string
  name: string
  description: string | null
  scheduled_for: string | null
  scheduled_time: string | null
  status: "planned" | "done" | "skipped"
}

export type ProgramWithItems = Program & {
  items: Array<{
    id: string
    target_sets: number | null
    target_reps: number | null
    target_duration_sec: number | null
    exercises: { name: string; muscle_group: string | null } | null
  }>
}

export type Exercise = {
  id: string
  name: string
  muscle_group: string | null
  default_unit: "reps" | "seconds" | "meters"
  user_id: string | null
}

export type WorkoutLog = {
  id: string
  performed_at: string
  sets: number | null
  reps: number | null
  weight_kg: number | null
  duration_sec: number | null
  notes: string | null
  exercises: { name: string; muscle_group: string | null } | null
}

export async function getUpcomingPrograms(userId: string, days = 7) {
  const supabase = await createClient()
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const end = new Date(today)
  end.setDate(end.getDate() + days)

  const { data } = await supabase
    .from("workout_programs")
    .select("*")
    .eq("user_id", userId)
    .gte("scheduled_for", today.toISOString().slice(0, 10))
    .lte("scheduled_for", end.toISOString().slice(0, 10))
    .order("scheduled_for", { ascending: true })
    .order("scheduled_time", { ascending: true })

  return (data ?? []) as Program[]
}

export async function getTodayProgramsWithItems(
  userId: string
): Promise<ProgramWithItems[]> {
  const supabase = await createClient()
  const today = new Date().toISOString().slice(0, 10)

  const { data } = await supabase
    .from("workout_programs")
    .select(
      "*, items:workout_program_items(id, target_sets, target_reps, target_duration_sec, exercises(name, muscle_group))"
    )
    .eq("user_id", userId)
    .eq("scheduled_for", today)
    .order("scheduled_time", { ascending: true })

  return (data ?? []) as unknown as ProgramWithItems[]
}

export async function getAllProgramsWithItems(
  userId: string
): Promise<ProgramWithItems[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("workout_programs")
    .select(
      "*, items:workout_program_items(id, target_sets, target_reps, target_duration_sec, exercises(name, muscle_group))"
    )
    .eq("user_id", userId)
    .order("scheduled_for", { ascending: false, nullsFirst: false })
    .limit(50)
  return (data ?? []) as unknown as ProgramWithItems[]
}

export async function listExercises(userId: string): Promise<Exercise[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("exercises")
    .select("id, name, muscle_group, default_unit, user_id")
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order("name", { ascending: true })
  return (data ?? []) as Exercise[]
}

export async function getRecentLogs(
  userId: string,
  limit = 20
): Promise<WorkoutLog[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("workout_logs")
    .select(
      "id, performed_at, sets, reps, weight_kg, duration_sec, notes, exercises(name, muscle_group)"
    )
    .eq("user_id", userId)
    .order("performed_at", { ascending: false })
    .limit(limit)
  return (data ?? []) as unknown as WorkoutLog[]
}
