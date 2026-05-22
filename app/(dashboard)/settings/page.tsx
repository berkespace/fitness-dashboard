import { LogOut, Settings as SettingsIcon } from "lucide-react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { signOut } from "@/app/(auth)/actions"
import { SectionHeader } from "@/components/dashboard/section-header"
import { ProfileForm } from "./profile-form"

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select(
      "display_name, height_cm, target_weight_kg, daily_calorie_goal, daily_water_ml_goal, daily_protein_goal_g, daily_carbs_goal_g, daily_fat_goal_g"
    )
    .eq("id", user.id)
    .maybeSingle()

  return (
    <div className="space-y-6">
      <SectionHeader
        icon={SettingsIcon}
        title="Settings"
        description="Profilini, hedeflerini ve hesabını yönet."
      />

      <ProfileForm profile={profile ?? null} />

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-zinc-100">Hesap</h3>
        <p className="mt-1 text-xs text-zinc-500">
          Bu hesapla şu an aktifsin: <span className="text-zinc-300">{user.email}</span>
        </p>
        <form action={signOut} className="mt-4">
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-900/50 bg-red-950/30 px-4 text-sm font-medium text-red-300 hover:bg-red-950/50"
          >
            <LogOut className="h-4 w-4" />
            Çıkış yap
          </button>
        </form>
      </section>
    </div>
  )
}
