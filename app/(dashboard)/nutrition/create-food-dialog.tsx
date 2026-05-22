"use client"

import { useState, useTransition } from "react"
import { Loader2, Sparkles } from "lucide-react"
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
import { createFood } from "./actions"

export function CreateFoodDialog() {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await createFood(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Yemek listeye eklendi")
      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 text-sm text-zinc-100 hover:bg-zinc-800">
        <Sparkles className="h-4 w-4" />
        Yeni yemek
      </DialogTrigger>
      <DialogContent className="max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
        <DialogTitle className="text-zinc-50">Yeni yemek tanımla</DialogTitle>
        <DialogDescription className="text-zinc-400">
          100 gram başına makro değerleri gir. Senin listende kalır.
        </DialogDescription>

        <form action={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs text-zinc-400">
              İsim
            </Label>
            <Input
              id="name"
              name="name"
              required
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field name="kcal_per_100g" label="Kcal / 100g" />
            <Field name="protein_g" label="Protein (g)" />
            <Field name="carbs_g" label="Karb (g)" />
            <Field name="fat_g" label="Yağ (g)" />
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

function Field({ name, label }: { name: string; label: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name} className="text-xs text-zinc-400">
        {label}
      </Label>
      <Input
        id={name}
        name={name}
        type="number"
        step="0.1"
        min={0}
        className="border-zinc-800 bg-zinc-950 text-zinc-100"
      />
    </div>
  )
}
