"use client"

import { useState, useTransition } from "react"
import { Loader2, Activity } from "lucide-react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { logWorkout } from "./actions"
import type { Exercise } from "@/lib/db/workouts"

export function LogWorkoutDialog({ exercises }: { exercises: Exercise[] }) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await logWorkout(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Antrenman kaydedildi")
      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-sm text-zinc-100 hover:bg-zinc-800">
        <Activity className="h-4 w-4" />
        Antrenman kaydet
      </DialogTrigger>
      <DialogContent className="max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
        <DialogTitle className="text-zinc-50">Antrenman kaydı</DialogTitle>
        <DialogDescription className="text-zinc-400">
          Yaptığın seti hızlıca kaydet.
        </DialogDescription>

        <form action={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs text-zinc-400">Egzersiz</Label>
            <select
              name="exercise_id"
              required
              className="h-9 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100"
            >
              <option value="">Seç...</option>
              {exercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Set" name="sets" />
            <Field label="Tekrar" name="reps" />
            <Field label="Ağırlık (kg)" name="weight_kg" step="0.5" />
            <Field label="Süre (sn)" name="duration_sec" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-zinc-400">Notlar</Label>
            <Textarea
              name="notes"
              rows={2}
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-9 items-center rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-lime-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Kaydet
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Field({
  label,
  name,
  step,
}: {
  label: string
  name: string
  step?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-zinc-400">{label}</Label>
      <Input
        name={name}
        type="number"
        step={step}
        min={0}
        className="border-zinc-800 bg-zinc-950 text-zinc-100"
      />
    </div>
  )
}
