import { createClient } from "@/lib/supabase/server"

export type Supplement = {
  id: string
  name: string
  dosage: string | null
  schedule_times: string[] | null
  active: boolean
  notes: string | null
}

export async function listSupplements(userId: string): Promise<Supplement[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("supplements")
    .select("id, name, dosage, schedule_times, active, notes")
    .eq("user_id", userId)
    .order("active", { ascending: false })
    .order("created_at", { ascending: false })
  return (data ?? []) as Supplement[]
}

export async function getTodayTakenCounts(
  userId: string
): Promise<Record<string, number>> {
  const supabase = await createClient()
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const { data } = await supabase
    .from("supplement_logs")
    .select("supplement_id")
    .eq("user_id", userId)
    .gte("taken_at", start.toISOString())

  const counts: Record<string, number> = {}
  for (const row of (data ?? []) as Array<{ supplement_id: string }>) {
    counts[row.supplement_id] = (counts[row.supplement_id] ?? 0) + 1
  }
  return counts
}
