"use client"

import { useTransition } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateProfile } from "./actions"

type Profile = {
  display_name: string | null
  height_cm: number | null
  target_weight_kg: number | null
  daily_calorie_goal: number | null
  daily_water_ml_goal: number | null
  daily_protein_goal_g: number | null
  daily_carbs_goal_g: number | null
  daily_fat_goal_g: number | null
}

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [pending, startTransition] = useTransition()

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await updateProfile(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Profil güncellendi")
    })
  }

  return (
    <form action={onSubmit} className="space-y-6">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-zinc-100">Profil</h3>
        <p className="mt-1 text-xs text-zinc-500">
          İsim ve fiziksel ölçülerin.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field
            label="İsim"
            name="display_name"
            type="text"
            defaultValue={profile?.display_name ?? ""}
          />
          <Field
            label="Boy (cm)"
            name="height_cm"
            type="number"
            step="0.1"
            defaultValue={profile?.height_cm ?? ""}
          />
          <Field
            label="Hedef kilo (kg)"
            name="target_weight_kg"
            type="number"
            step="0.1"
            defaultValue={profile?.target_weight_kg ?? ""}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-zinc-100">Günlük hedefler</h3>
        <p className="mt-1 text-xs text-zinc-500">
          Dashboard ve nutrition sayfası bu hedeflere göre çalışır.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field
            label="Kalori (kcal)"
            name="daily_calorie_goal"
            type="number"
            defaultValue={profile?.daily_calorie_goal ?? 2200}
          />
          <Field
            label="Su (ml)"
            name="daily_water_ml_goal"
            type="number"
            defaultValue={profile?.daily_water_ml_goal ?? 2500}
          />
          <Field
            label="Protein (g)"
            name="daily_protein_goal_g"
            type="number"
            defaultValue={profile?.daily_protein_goal_g ?? 140}
          />
          <Field
            label="Karb (g)"
            name="daily_carbs_goal_g"
            type="number"
            defaultValue={profile?.daily_carbs_goal_g ?? 250}
          />
          <Field
            label="Yağ (g)"
            name="daily_fat_goal_g"
            type="number"
            defaultValue={profile?.daily_fat_goal_g ?? 70}
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-lime-400 px-5 text-sm font-semibold text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Kaydet
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  name,
  type,
  step,
  defaultValue,
}: {
  label: string
  name: string
  type: string
  step?: string
  defaultValue?: string | number | null
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name} className="text-xs text-zinc-400">
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue ?? ""}
        className="border-zinc-800 bg-zinc-950 text-zinc-100"
      />
    </div>
  )
}
