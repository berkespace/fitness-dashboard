import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  hint,
  className,
}: {
  label: string
  value: string | number | null
  unit?: string
  icon?: LucideIcon
  hint?: string
  className?: string
}) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "—"
      : String(value)

  return (
    <div
      className={cn(
        "rounded-2xl border border-zinc-800 bg-zinc-900 p-5",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <p className="text-xs uppercase tracking-wider text-zinc-500">
          {label}
        </p>
        {Icon ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-lime-400">
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-semibold tracking-tight text-zinc-50">
          {displayValue}
        </span>
        {unit && (
          <span className="text-sm font-medium text-zinc-500">{unit}</span>
        )}
      </div>
      {hint && <p className="mt-2 text-xs text-zinc-500">{hint}</p>}
    </div>
  )
}
