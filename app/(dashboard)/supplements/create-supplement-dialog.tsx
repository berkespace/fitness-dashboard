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
import { createSupplement } from "./actions"

export function CreateSupplementDialog() {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function onSubmit(formData: FormData) {
    startTransition(async () => {
      const res = await createSupplement(formData)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Takviye eklendi")
      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-10 items-center gap-2 rounded-xl bg-lime-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-lime-300">
        <Plus className="h-4 w-4" />
        Yeni takviye
      </DialogTrigger>
      <DialogContent className="max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
        <DialogTitle className="text-zinc-50">Yeni takviye</DialogTitle>
        <DialogDescription className="text-zinc-400">
          Vitamin / takviye eklemek için isim ve dozajı yaz.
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
              placeholder="D3 vitamini"
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dosage" className="text-xs text-zinc-400">
              Dozaj
            </Label>
            <Input
              id="dosage"
              name="dosage"
              placeholder="2000 IU"
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="schedule_times" className="text-xs text-zinc-400">
              Saatler (virgülle ayrılmış, örn: 08:00, 20:00)
            </Label>
            <Input
              id="schedule_times"
              name="schedule_times"
              placeholder="08:00, 20:00"
              className="border-zinc-800 bg-zinc-950 text-zinc-100"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs text-zinc-400">
              Not
            </Label>
            <Textarea
              id="notes"
              name="notes"
              rows={2}
              placeholder="Yemekle al"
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
