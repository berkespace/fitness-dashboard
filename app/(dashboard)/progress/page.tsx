import { LineChart } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getLatestMetrics } from "@/lib/db/metrics"
import { SectionHeader } from "@/components/dashboard/section-header"
import { TrendChart, type TrendPoint } from "@/components/dashboard/trend-chart"
import { AddMetricDialog } from "./add-metric-dialog"

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatShort(iso: string) {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
  })
}

export default async function ProgressPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const metrics = await getLatestMetrics(user.id)
  const oldestFirst = [...metrics].reverse()

  const weightPoints: TrendPoint[] = oldestFirst
    .filter((m) => typeof m.weight_kg === "number")
    .map((m) => ({ date: formatShort(m.recorded_at), value: m.weight_kg as number }))

  const hrPoints: TrendPoint[] = oldestFirst
    .filter((m) => typeof m.heart_rate_bpm === "number")
    .map((m) => ({ date: formatShort(m.recorded_at), value: m.heart_rate_bpm as number }))

  const hydPoints: TrendPoint[] = oldestFirst
    .filter((m) => typeof m.hydration_ml === "number")
    .map((m) => ({ date: formatShort(m.recorded_at), value: m.hydration_ml as number }))

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={LineChart}
        title="Progress"
        description="Vücut ölçümlerini, su tüketimini, kalp atışını zaman içinde izle."
        action={<AddMetricDialog />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Kilo" unit="kg" data={weightPoints} color="#a3e635" />
        <ChartCard title="Kalp atışı" unit="bpm" data={hrPoints} color="#f87171" />
        <ChartCard title="Hidrasyon" unit="ml" data={hydPoints} color="#60a5fa" />
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h3 className="text-sm font-semibold text-zinc-100">
            Son ölçümler
          </h3>
          <span className="text-xs text-zinc-500">
            {metrics.length} kayıt
          </span>
        </div>
        {metrics.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-zinc-500">
            Henüz ölçüm yok. Sağ üstten yeni ölçüm ekle.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3 text-left font-medium">Tarih</th>
                  <th className="px-3 py-3 text-right font-medium">Kilo</th>
                  <th className="px-3 py-3 text-right font-medium">Nabız</th>
                  <th className="px-3 py-3 text-right font-medium">Su</th>
                  <th className="px-3 py-3 text-right font-medium">Blood</th>
                  <th className="px-5 py-3 text-left font-medium">Not</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {metrics.map((m) => (
                  <tr key={m.id} className="hover:bg-zinc-900/60">
                    <td className="px-5 py-3 text-zinc-300">
                      {formatDate(m.recorded_at)}
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-100">
                      {m.weight_kg ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-100">
                      {m.heart_rate_bpm ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-100">
                      {m.hydration_ml ?? "—"}
                    </td>
                    <td className="px-3 py-3 text-right text-zinc-100">
                      {m.blood_cells_estimate ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-zinc-400">
                      {m.notes ?? ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function ChartCard({
  title,
  unit,
  data,
  color,
}: {
  title: string
  unit: string
  data: TrendPoint[]
  color: string
}) {
  const latest = data[data.length - 1]
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
        <span className="text-xs text-zinc-500">
          {latest ? `Son: ${latest.value} ${unit}` : "—"}
        </span>
      </div>
      <div className="mt-3">
        <TrendChart data={data} unit={unit} color={color} />
      </div>
    </div>
  )
}
