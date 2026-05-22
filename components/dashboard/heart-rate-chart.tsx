"use client"

import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export type HeartRatePoint = { time: string; bpm: number }

export function HeartRateChart({
  data,
  current,
  average,
  max,
}: {
  data: HeartRatePoint[]
  current: number | null
  average: number | null
  max: number | null
}) {
  const hasData = data.length > 0
  const chartData = hasData
    ? data
    : Array.from({ length: 12 }, (_, i) => ({
        time: `${i * 2}:00`,
        bpm: 60 + Math.round(15 * Math.sin(i / 1.5)),
      }))

  return (
    <div className="flex h-full flex-col">
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 4, bottom: 0, left: 0 }}
          >
            <defs>
              <linearGradient id="hr-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a3e635" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#a3e635" stopOpacity={1} />
              </linearGradient>
            </defs>
            <XAxis dataKey="time" hide />
            <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
            <Tooltip
              contentStyle={{
                background: "#18181b",
                border: "1px solid #27272a",
                borderRadius: 8,
                color: "#e4e4e7",
                fontSize: 12,
              }}
              labelStyle={{ color: "#a1a1aa" }}
              formatter={(value) => [`${value} bpm`, "Heart rate"]}
            />
            <Line
              type="monotone"
              dataKey="bpm"
              stroke="url(#hr-line)"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-zinc-800 pt-4">
        <Stat label="Current" value={current} unit="bpm" />
        <Stat label="Average" value={average} unit="bpm" />
        <Stat label="Max" value={max} unit="bpm" />
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  unit,
}: {
  label: string
  value: number | null
  unit: string
}) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p className="mt-1 text-base font-semibold text-zinc-100">
        {value === null ? "—" : value} {value !== null && (
          <span className="text-xs font-normal text-zinc-500">{unit}</span>
        )}
      </p>
    </div>
  )
}
