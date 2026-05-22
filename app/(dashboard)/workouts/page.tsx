import { Dumbbell } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getAllProgramsWithItems,
  getRecentLogs,
  listExercises,
} from "@/lib/db/workouts"
import { SectionHeader } from "@/components/dashboard/section-header"
import { CreateProgramDialog } from "./create-program-dialog"
import { LogWorkoutDialog } from "./log-workout-dialog"
import { ProgramCard } from "./program-card"

export default async function WorkoutsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [programs, exercises, logs] = await Promise.all([
    getAllProgramsWithItems(user.id),
    listExercises(user.id),
    getRecentLogs(user.id, 20),
  ])

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Dumbbell}
        title="Workouts"
        description="Antrenman programlarını oluştur ve setlerini kaydet."
        action={
          <div className="flex gap-2">
            <LogWorkoutDialog exercises={exercises} />
            <CreateProgramDialog exercises={exercises} />
          </div>
        }
      />

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-100">Programlar</h2>
          <span className="text-xs text-zinc-500">{programs.length} program</span>
        </div>
        {programs.length === 0 ? (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 text-sm text-zinc-500">
            Henüz program yok. Sağ üstten {`"Yeni program"`} oluştur.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {programs.map((p) => (
              <ProgramCard key={p.id} program={p} />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-zinc-100">Son loglar</h2>
          <span className="text-xs text-zinc-500">{logs.length} kayıt</span>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900">
          {logs.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-zinc-500">
              Henüz log yok.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">Tarih</th>
                    <th className="px-3 py-3 text-left font-medium">Egzersiz</th>
                    <th className="px-3 py-3 text-right font-medium">Set</th>
                    <th className="px-3 py-3 text-right font-medium">Tekrar</th>
                    <th className="px-3 py-3 text-right font-medium">kg</th>
                    <th className="px-3 py-3 text-right font-medium">Süre</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-zinc-900/60">
                      <td className="px-5 py-3 text-zinc-400">
                        {new Date(l.performed_at).toLocaleString("tr-TR", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-3 py-3 text-zinc-100">
                        {l.exercises?.name ?? "—"}
                      </td>
                      <td className="px-3 py-3 text-right text-zinc-100">
                        {l.sets ?? "—"}
                      </td>
                      <td className="px-3 py-3 text-right text-zinc-100">
                        {l.reps ?? "—"}
                      </td>
                      <td className="px-3 py-3 text-right text-zinc-100">
                        {l.weight_kg ?? "—"}
                      </td>
                      <td className="px-3 py-3 text-right text-zinc-100">
                        {l.duration_sec ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
