import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatNumber } from '@/lib/utils'
import type { Goal, NutritionResults } from '@/types'

interface CalorieComparisonChartProps {
  results: NutritionResults
  goal: Goal
}

export function CalorieComparisonChart({ results, goal }: CalorieComparisonChartProps) {
  const goalColor = goal === 'lose' ? '#38bdf8' : goal === 'gain' ? '#34d399' : '#8b5cf6'
  const data = [
    { name: 'BMR', label: 'Resting (BMR)', kcal: results.bmr, color: '#64748b' },
    { name: 'Maintenance', label: 'Maintenance (TDEE)', kcal: results.tdee, color: '#a78bfa' },
    { name: 'Target', label: 'Your target', kcal: results.calories, color: goalColor },
  ]

  const max = Math.max(...data.map((d) => d.kcal), 1)

  return (
    <div className="h-56 w-full" role="img" aria-label={`Comparison: BMR ${results.bmr} kcal, Maintenance ${results.tdee} kcal, Goal target ${results.calories} kcal`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barCategoryGap="28%">
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 12 }}
          />
          <YAxis
            domain={[0, Math.ceil((max * 1.15) / 100) * 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(v: number) => `${v}`}
          />
          <Tooltip
            cursor={{ fill: 'rgb(255 255 255 / 0.03)' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload as (typeof data)[number]
              return (
                <div className="glass-strong rounded-xl px-3 py-2 text-xs shadow-xl">
                  <p className="font-medium text-fg">{d.label}</p>
                  <p className="mt-1 font-mono text-muted tabular">{formatNumber(d.kcal)} kcal/day</p>
                </div>
              )
            }}
          />
          <Bar dataKey="kcal" radius={[10, 10, 4, 4]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
