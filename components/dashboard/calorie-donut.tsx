"use client"

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts"

type Macro = { name: string; value: number; color: string; percent: number }

export function CalorieDonut({
  kcal,
  goal,
  protein,
  carbs,
  fat,
}: {
  kcal: number
  goal: number
  protein: number
  carbs: number
  fat: number
}) {
  const totalGrams = Math.max(protein + carbs + fat, 1)
  const macros: Macro[] = [
    {
      name: "Carbs",
      value: carbs,
      color: "#a3e635",
      percent: (carbs / totalGrams) * 100,
    },
    {
      name: "Protein",
      value: protein,
      color: "#34d399",
      percent: (protein / totalGrams) * 100,
    },
    {
      name: "Fat",
      value: fat,
      color: "#fbbf24",
      percent: (fat / totalGrams) * 100,
    },
  ]

  const consumedPct = goal > 0 ? Math.min((kcal / goal) * 100, 100) : 0
  const ringData = [
    { name: "Consumed", value: consumedPct, color: "#a3e635" },
    { name: "Remaining", value: 100 - consumedPct, color: "#27272a" },
  ]

  return (
    <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
      <div className="relative h-44 w-44 self-center justify-self-center sm:self-start">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={ringData}
              dataKey="value"
              innerRadius={65}
              outerRadius={85}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive={false}
            >
              {ringData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold text-zinc-50">
            {Math.round(consumedPct)}%
          </span>
          <span className="text-xs text-zinc-500">{kcal} / {goal} kcal</span>
        </div>
      </div>

      <ul className="flex flex-col justify-center gap-3">
        {macros.map((m) => (
          <li key={m.name} className="flex items-center gap-3">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: m.color }}
            />
            <span className="text-sm text-zinc-300">{m.name}</span>
            <span className="ml-auto text-sm font-medium text-zinc-100">
              {m.value} g
            </span>
            <span className="w-12 text-right text-xs text-zinc-500">
              {m.percent.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
