import type { LucideIcon } from "lucide-react"

export function ComingSoon({
  title,
  description,
  icon: Icon,
  features,
}: {
  title: string
  description: string
  icon: LucideIcon
  features: string[]
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-lime-400/10 text-lime-400">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-zinc-50">{title}</h1>
          <p className="mt-1 text-sm text-zinc-400">{description}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-6">
        <p className="text-sm font-medium text-zinc-300">Yakında bu sayfada:</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {features.map((f) => (
            <li
              key={f}
              className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
              {f}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-zinc-500">
          Bu modül için form ve veri girişi sonraki güncellemede aktif olacak.
        </p>
      </div>
    </div>
  )
}
