"use client"

import { useMemo, useState, useTransition } from "react"
import { Loader2, Plus, Search } from "lucide-react"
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
import { addMealEntry } from "./actions"
import type { FoodItem } from "@/lib/db/nutrition"

const MEAL_TYPES = [
  { value: "breakfast", label: "Kahvaltı" },
  { value: "lunch", label: "Öğle" },
  { value: "dinner", label: "Akşam" },
  { value: "snack", label: "Atıştırma" },
]

export function AddMealDialog({ foods }: { foods: FoodItem[] }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<FoodItem | null>(null)
  const [quantity, setQuantity] = useState(100)
  const [mealType, setMealType] = useState("snack")
  const [pending, startTransition] = useTransition()

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return foods.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 20)
  }, [foods, search])

  const macros = selected
    ? {
        kcal: (((selected.kcal_per_100g ?? 0) * quantity) / 100).toFixed(0),
        protein: (((selected.protein_g ?? 0) * quantity) / 100).toFixed(1),
        carbs: (((selected.carbs_g ?? 0) * quantity) / 100).toFixed(1),
        fat: (((selected.fat_g ?? 0) * quantity) / 100).toFixed(1),
      }
    : null

  function onSubmit() {
    if (!selected) {
      toast.error("Önce bir yemek seç")
      return
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      toast.error("Geçerli miktar gir")
      return
    }
    const fd = new FormData()
    fd.set("food_id", selected.id)
    fd.set("quantity_g", String(quantity))
    fd.set("meal_type", mealType)
    startTransition(async () => {
      const res = await addMealEntry(fd)
      if (!res.ok) {
        toast.error(res.error)
        return
      }
      toast.success("Yemek eklendi")
      setOpen(false)
      setSelected(null)
      setSearch("")
      setQuantity(100)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex h-10 items-center gap-2 rounded-xl bg-lime-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-lime-300">
        <Plus className="h-4 w-4" />
        Yemek ekle
      </DialogTrigger>
      <DialogContent className="max-w-lg border-zinc-800 bg-zinc-900 text-zinc-100">
        <DialogTitle className="text-zinc-50">Yemek ekle</DialogTitle>
        <DialogDescription className="text-zinc-400">
          Listeden seç, miktarı ve öğünü belirle.
        </DialogDescription>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Yemek</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tavuk, yumurta, muz..."
                className="border-zinc-800 bg-zinc-950 pl-9 text-zinc-100"
              />
            </div>
            <div className="max-h-44 overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950">
              {filtered.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-zinc-500">
                  Sonuç yok
                </p>
              ) : (
                <ul className="divide-y divide-zinc-800">
                  {filtered.map((f) => (
                    <li key={f.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(f)}
                        className={
                          "flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-zinc-900 " +
                          (selected?.id === f.id
                            ? "bg-zinc-900 text-lime-300"
                            : "text-zinc-200")
                        }
                      >
                        <span className="truncate">{f.name}</span>
                        <span className="text-xs text-zinc-500">
                          {f.kcal_per_100g ?? 0} kcal / 100g
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-zinc-400">Miktar (g)</Label>
              <Input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="border-zinc-800 bg-zinc-950 text-zinc-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-zinc-400">Öğün</Label>
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="h-9 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100"
              >
                {MEAL_TYPES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {macros && (
            <div className="grid grid-cols-4 gap-2 rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-center text-xs">
              <MacroPreview label="kcal" value={macros.kcal} />
              <MacroPreview label="protein" value={`${macros.protein}g`} />
              <MacroPreview label="carbs" value={`${macros.carbs}g`} />
              <MacroPreview label="fat" value={`${macros.fat}g`} />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-9 items-center rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              İptal
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={pending}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-lime-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-lime-300 disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Ekle
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function MacroPreview({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-zinc-100">{value}</p>
    </div>
  )
}
