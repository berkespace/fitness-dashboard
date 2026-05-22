import { Activity, Droplet, HeartPulse, Scale } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import {
  getLatestMetrics,
  getProfile,
  getTodayHydration,
  pickLatest,
} from "@/lib/db/metrics"
import { getTodayNutrition } from "@/lib/db/nutrition"
import {
  getTodayProgramsWithItems,
  getUpcomingPrograms,
} from "@/lib/db/workouts"
import { StatCard } from "@/components/dashboard/stat-card"
import { CalorieDonut } from "@/components/dashboard/calorie-donut"
import { HeartRateChart, type HeartRatePoint } from "@/components/dashboard/heart-rate-chart"
import { GoalCard } from "@/components/dashboard/goal-card"
import { ActivityTable } from "@/components/dashboard/activity-table"
import { TrainerCard } from "@/components/dashboard/trainer-card"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [profile, metrics, hydration, nutrition, todayPrograms, upcoming] =
    await Promise.all([
      getProfile(user.id),
      getLatestMetrics(user.id),
      getTodayHydration(user.id),
      getTodayNutrition(user.id),
      getTodayProgramsWithItems(user.id),
      getUpcomingPrograms(user.id, 7),
    ])

  const weight = pickLatest(metrics, "weight_kg")
  const currentHr = pickLatest(metrics, "heart_rate_bpm")
  const bloodCells = pickLatest(metrics, "blood_cells_estimate")

  const hydrationGoal = profile?.daily_water_ml_goal ?? 2500
  const hydrationPct = hydrationGoal
    ? Math.round((hydration / hydrationGoal) * 100)
    : 0

  const hrPoints: HeartRatePoint[] = metrics
    .filter((m) => typeof m.heart_rate_bpm === "number")
    .slice(0, 24)
    .reverse()
    .map((m) => ({
      time: new Date(m.recorded_at).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      bpm: m.heart_rate_bpm as number,
    }))

  const hrValues = hrPoints.map((p) => p.bpm)
  const avgHr =
    hrValues.length > 0
      ? Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length)
      : null
  const maxHr = hrValues.length > 0 ? Math.max(...hrValues) : null

  const hasAnyData =
    metrics.length > 0 ||
    nutrition.kcal > 0 ||
    todayPrograms.length > 0 ||
    upcoming.length > 0

  return (
    <div className="space-y-6">
      {!hasAnyData && <EmptyHero />}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Weight balance"
          value={weight ?? null}
          unit="kg"
          icon={Scale}
          hint={
            profile?.target_weight_kg
              ? `Hedef: ${profile.target_weight_kg} kg`
              : "Hedef belirle"
          }
        />
        <StatCard
          label="Heart rate"
          value={currentHr ?? null}
          unit="bpm"
          icon={HeartPulse}
          hint="Son ölçüm"
        />
        <StatCard
          label="Hydration"
          value={hydrationPct || null}
          unit="%"
          icon={Droplet}
          hint={`${hydration} / ${hydrationGoal} ml`}
        />
        <StatCard
          label="Blood cells"
          value={bloodCells ?? null}
          unit=""
          icon={Activity}
          hint="Son ölçüm"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100">
              Daily intake
            </h3>
            <a
              href="/nutrition"
              className="text-xs font-medium text-zinc-400 hover:text-zinc-100"
            >
              View full details →
            </a>
          </div>
          <div className="mt-4">
            <CalorieDonut
              kcal={nutrition.kcal}
              goal={profile?.daily_calorie_goal ?? 2200}
              protein={nutrition.protein}
              carbs={nutrition.carbs}
              fat={nutrition.fat}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100">Heart rate</h3>
            <span className="text-xs text-zinc-500">Son ölçümler</span>
          </div>
          <div className="mt-4">
            <HeartRateChart
              data={hrPoints}
              current={currentHr ?? null}
              average={avgHr}
              max={maxHr}
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <GoalCard programs={todayPrograms} />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityTable programs={upcoming} />
        </div>
        <div>
          <TrainerCard />
        </div>
      </section>
    </div>
  )
}

function EmptyHero() {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-emerald-500/10 via-zinc-900 to-zinc-900 p-6">
      <h2 className="text-xl font-semibold text-zinc-50">
        Hoş geldin! İlk verini eklemekle başla.
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-zinc-400">
        Henüz hiçbir ölçüm veya antrenman yok. Profilini ve hedefini ayarla,
        sonra Progress sayfasından ilk tartını ekle. Dashboard buradan
        otomatik dolacak.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href="/progress"
          className="inline-flex h-9 items-center rounded-lg bg-lime-400 px-4 text-sm font-medium text-zinc-950 hover:bg-lime-300"
        >
          Ölçüm ekle
        </a>
        <a
          href="/settings"
          className="inline-flex h-9 items-center rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm font-medium text-zinc-100 hover:bg-zinc-800"
        >
          Profili ayarla
        </a>
      </div>
    </div>
  )
}
