import { createClient } from "@/lib/supabase/server"

export type BodyMetric = {
  id: string
  recorded_at: string
  weight_kg: number | null
  heart_rate_bpm: number | null
  hydration_ml: number | null
  blood_cells_estimate: number | null
  notes: string | null
}

export async function getLatestMetrics(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("body_metrics")
    .select("*")
    .eq("user_id", userId)
    .order("recorded_at", { ascending: false })
    .limit(50)
  return (data ?? []) as BodyMetric[]
}

export function pickLatest<T extends BodyMetric>(
  rows: T[],
  key: keyof BodyMetric
): number | null {
  for (const r of rows) {
    const v = r[key]
    if (typeof v === "number") return v
  }
  return null
}

export async function getTodayHydration(userId: string) {
  const supabase = await createClient()
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const { data } = await supabase
    .from("body_metrics")
    .select("hydration_ml")
    .eq("user_id", userId)
    .gte("recorded_at", start.toISOString())
  return (data ?? []).reduce(
    (sum, r) => sum + (Number(r.hydration_ml) || 0),
    0
  )
}

export async function getProfile(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle()
  return data
}
