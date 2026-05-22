"use client"

import { useState, useTransition } from "react"
import { Loader2, Plus, X } from "lucide-react"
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
import { createProgram } from "./actions"
import type { Exercise } from "@/lib/db/workouts"

type Item = {
  exercise_id: string
  target_sets: string
  target_reps: string
  target_duration_sec: string
}

const emptyItem: Item = {
  exercise_id: "",
  target_sets: "",
  target_reps: "",
  target_duration_sec: "",
}

export function CreateProgramDialog({ exercises }: { exercises: Exercise[] }) {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Item[]>([{ ...emptyItem }])
  const [pending, startTransition] = useTransition()

  function addItem() {
    setItems((prev) => [...prev, { ...emptyItem }])
  }
  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx))
  }
  function patchItem(idx: number, patch: Partial<Item>) {
    setItems((prev) =>
      prev.map((it, i) => (i === idx ? { ...it, ...patch } : it))
    )
  }

  function onSubmit(formData: FormData) {
    const cleaned = items
      .filter((it) => it.exercise_id)
      .map((it) => ({
        exercise_id: it.exercise_id,
        target_sets: it.target_sets ? Number(it.target_sets) : null,
        target_reps: it.target_reps ? Number(it.target_reps) : null,
        target_duration_sec: it.target_duration_sec
          ? Number(it.target_duration_sec)
          : null,
      }))

    if (cleaned.length === 0) {
      toast.error("En az bir egzersiz seç")
      return
    }

    startTransition(async () => {
      const res = await createProgram({
        name: String(formData.get("name") || ""),
        description: String(formData.get("description") || ""),
        scheduled_for: String(formData.get("scheduled_for") || ""),
        scheduled_time: String(formData.get("scheduled_time") || ""),
        items: cleaned,
      })
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Program oluşturuldu")
      setOpen(false)
      setItems([{ ...emptyItem }])
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-10 items-center gap-2 rounded-xl bg-lime-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-lime-300">
        <Plus className="h-4 w-4" />
        Yeni program
      </DialogTrigger>
      <DialogContent className="max-w-2xl border-zinc-800 bg-zinc-900 text-zinc-100">
        <DialogTitle className="text-zinc-50">Yeni antrenman programı</DialogTitle>
        <DialogDescription className="text-zinc-400">
          Programı isimlendir, planla ve egzersizleri ekle.
        </DialogDescription>

        <form action={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs text-zinc-400">
                Program adı
              </Label>
              <Input
                id="name"
                name="name"
                required
                placeholder="ABS & Stretch"
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs text-zinc-400">
                Kısa açıklama
              </Label>
              <Input
                id="description"
                name="description"
                placeholder="Sabah hareketleri"
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scheduled_for" className="text-xs text-zinc-400">
                Tarih
              </Label>
              <Input
                id="scheduled_for"
                name="scheduled_for"
                type="date"
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scheduled_time" className="text-xs text-zinc-400">
                Saat
              </Label>
              <Input
                id="scheduled_time"
                name="scheduled_time"
                type="time"
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-zinc-400">Egzersizler</Label>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 text-xs text-lime-400 hover:text-lime-300"
              >
                <Plus className="h-3 w-3" /> Egzersiz ekle
              </button>
            </div>
            <div className="space-y-2">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_60px_60px_60px_32px] gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-2"
                >
                  <select
                    value={it.exercise_id}
                    onChange={(e) =>
                      patchItem(idx, { exercise_id: e.target.value })
                    }
                    className="h-9 rounded-md border border-zinc-800 bg-zinc-900 px-2 text-sm text-zinc-100"
                  >
                    <option value="">Egzersiz seç</option>
                    {exercises.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="number"
                    placeholder="Sets"
                    value={it.target_sets}
                    onChange={(e) =>
                      patchItem(idx, { target_sets: e.target.value })
                    }
                    className="h-9 border-zinc-800 bg-zinc-900 text-center text-sm text-zinc-100"
                  />
                  <Input
                    type="number"
                    placeholder="Reps"
                    value={it.target_reps}
                    onChange={(e) =>
                      patchItem(idx, { target_reps: e.target.value })
                    }
                    className="h-9 border-zinc-800 bg-zinc-900 text-center text-sm text-zinc-100"
                  />
                  <Input
                    type="number"
                    placeholder="Süre"
                    value={it.target_duration_sec}
                    onChange={(e) =>
                      patchItem(idx, { target_duration_sec: e.target.value })
                    }
                    className="h-9 border-zinc-800 bg-zinc-900 text-center text-sm text-zinc-100"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    disabled={items.length === 1}
                    className="flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-900 hover:text-red-400 disabled:opacity-30"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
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
