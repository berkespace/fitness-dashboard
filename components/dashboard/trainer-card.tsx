const trainers = [
  { name: "John Arnold", role: "Strength", gradient: "from-amber-400/40 to-rose-500/40" },
  { name: "Kathryn H.", role: "Cardio", gradient: "from-sky-400/40 to-violet-500/40" },
  { name: "Harry K.", role: "Mobility", gradient: "from-emerald-400/40 to-lime-500/40" },
]

export function TrainerCard() {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <h3 className="text-sm font-semibold text-zinc-100">Trainer</h3>
      <p className="mt-1 text-xs text-zinc-500">Bu hafta öne çıkanlar</p>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {trainers.map((t) => (
          <div
            key={t.name}
            className={`relative overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-br ${t.gradient} p-3`}
          >
            <div className="aspect-[3/4] rounded-lg bg-zinc-950/60" />
            <p className="mt-2 truncate text-xs font-semibold text-zinc-100">
              {t.name}
            </p>
            <p className="truncate text-[10px] text-zinc-300">{t.role}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
