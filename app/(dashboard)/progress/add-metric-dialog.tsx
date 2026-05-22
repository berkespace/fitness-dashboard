"use client"

import { useState, useTransition } from "react"
import { Loader2, Plus } from "lucide-react"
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
import { addMetric } from "./actions"

export function AddMetricDialog() {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await addMetric(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Ölçüm kaydedildi")
      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-10 items-center gap-2 rounded-xl bg-lime-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-lime-300">
        <Plus className="h-4 w-4" />
        Yeni ölçüm
      </DialogTrigger>
      <DialogContent className="max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
        <DialogTitle className="text-zinc-50">Yeni ölçüm ekle</DialogTitle>
        <DialogDescription className="text-zinc-400">
          En az bir alan doldur. Boş bırakılanlar kaydedilmez.
        </DialogDescription>

        <form action={onSubmit} className="mt-2 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kilo (kg)" name="weight_kg" type="number" step="0.1" />
            <Field label="Kalp atışı (bpm)" name="heart_rate_bpm" type="number" />
            <Field label="Hidrasyon (ml)" name="hydration_ml" type="number" />
            <Field label="Blood cells" name="blood_cells_estimate" type="number" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="recorded_at" className="text-zinc-300">
              Zaman
            </Label>
            <Input
              id="recorded_at"
              name="recorded_at"
              type="datetime-local"
              defaultValue={localNowIso()}
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-zinc-300">
              Notlar
            </Label>
            <Textarea
              id="notes"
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
  type,
  step,
}: {
  label: string
  name: string
  type: string
  step?: string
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
        className="border-zinc-800 bg-zinc-950 text-zinc-100"
      />
    </div>
  )
}

function localNowIso() {
  const d = new Date()
  const off = d.getTimezoneOffset()
  const local = new Date(d.getTime() - off * 60 * 1000)
  return local.toISOString().slice(0, 16)
}
