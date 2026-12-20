import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { toDisplayWeight, weightUnit } from '@/lib/units'
import { formatDate } from '@/lib/utils'
import type { ProgressEntry, UnitSystem } from '@/types'

interface ProgressChartProps {
  entries: ProgressEntry[]
  units: UnitSystem
  targetWeightKg?: number
}

export function ProgressChart({ entries, units, targetWeightKg }: ProgressChartProps) {
  const wu = weightUnit(units)
  const data = entries.map((e) => ({
    date: e.date,
    label: formatDate(e.date, { month: 'short', day: 'numeric' }),
    weight: toDisplayWeight(e.weightKg, units),
    note: e.note,
  }))

  const goal = targetWeightKg ? toDisplayWeight(targetWeightKg, units) : undefined
  const values = data.map((d) => d.weight)
  if (goal !== undefined) values.push(goal)
  const min = Math.floor(Math.min(...values) - 2)
  const max = Math.ceil(Math.max(...values) + 2)

  return (
    <div className="h-64 w-full" role="img" aria-label={`Weight history chart with ${entries.length} entries`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="nf-weight-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgb(255 255 255 / 0.05)" vertical={false} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <YAxis
            domain={[min, max]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(v: number) => `${v}`}
          />
          {goal !== undefined && (
            <ReferenceLine
              y={goal}
              stroke="#34d399"
              strokeDasharray="4 4"
              label={{ value: `Goal ${goal} ${wu}`, fill: '#34d399', fontSize: 11, position: 'insideTopRight' }}
            />
          )}
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload as (typeof data)[number]
              return (
                <div className="glass-strong rounded-xl px-3 py-2 text-xs shadow-xl">
                  <p className="font-medium text-fg">{formatDate(d.date)}</p>
                  <p className="mt-1 font-mono text-accent-2 tabular">
                    {d.weight} {wu}
                  </p>
                  {d.note && <p className="mt-1 max-w-48 text-muted">{d.note}</p>}
                </div>
              )
            }}
          />
          <Area
            type="monotone"
            dataKey="weight"
            stroke="#38bdf8"
            strokeWidth={2.5}
            fill="url(#nf-weight-fill)"
            dot={{ r: 3.5, fill: '#080b14', stroke: '#38bdf8', strokeWidth: 2 }}
            activeDot={{ r: 5.5, fill: '#38bdf8', stroke: '#f8fafc', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
