import { Pill } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getTodayTakenCounts,
  listSupplements,
} from "@/lib/db/supplements"
import { SectionHeader } from "@/components/dashboard/section-header"
import { CreateSupplementDialog } from "./create-supplement-dialog"
import { SupplementCard } from "./supplement-card"

export default async function SupplementsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [supps, counts] = await Promise.all([
    listSupplements(user.id),
    getTodayTakenCounts(user.id),
  ])

  const active = supps.filter((s) => s.active)
  const passive = supps.filter((s) => !s.active)

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={Pill}
        title="Supplements"
        description="Vitamin ve takviyelerini yönet, günlük alımlarını işaretle."
        action={<CreateSupplementDialog />}
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold text-zinc-100">
          Aktif takviyeler
        </h2>
        {active.length === 0 ? (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 text-sm text-zinc-500">
            Aktif takviye yok. Sağ üstten yeni takviye ekle.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {active.map((s) => (
              <SupplementCard
                key={s.id}
                supp={s}
                takenCount={counts[s.id] ?? 0}
              />
            ))}
          </div>
        )}
      </section>

      {passive.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold text-zinc-100">
            Pasif takviyeler
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {passive.map((s) => (
              <SupplementCard
                key={s.id}
                supp={s}
                takenCount={counts[s.id] ?? 0}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
