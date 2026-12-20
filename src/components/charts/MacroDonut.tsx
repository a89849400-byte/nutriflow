import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { NutritionResults } from '@/types'
import { formatNumber } from '@/lib/utils'

interface MacroDonutProps {
  results: NutritionResults
}

const MACRO_META = [
  { key: 'protein', label: 'Protein', color: '#a78bfa' },
  { key: 'carbs', label: 'Carbohydrates', color: '#38bdf8' },
  { key: 'fat', label: 'Fat', color: '#fbbf24' },
] as const

export function MacroDonut({ results }: MacroDonutProps) {
  const data = MACRO_META.map((m) => ({
    name: m.label,
    value: results[m.key].kcal,
    grams: results[m.key].grams,
    percent: results[m.key].percent,
    color: m.color,
  }))

  const totalKcal = results.protein.kcal + results.carbs.kcal + results.fat.kcal

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
      <div className="relative h-56 w-56 shrink-0" role="img" aria-label={`Macronutrient split: ${data.map((d) => `${d.name} ${d.percent}%`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="92%"
              paddingAngle={3}
              strokeWidth={0}
              cornerRadius={6}
              isAnimationActive
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const d = payload[0].payload as (typeof data)[number]
                return (
                  <div className="glass-strong rounded-xl px-3 py-2 text-xs shadow-xl">
                    <div className="flex items-center gap-2 font-medium text-fg">
                      <span className="size-2 rounded-full" style={{ background: d.color }} />
                      {d.name}
                    </div>
                    <p className="mt-1 font-mono text-muted tabular">
                      {formatNumber(d.grams)} g · {formatNumber(d.value)} kcal ({d.percent}%)
                    </p>
                  </div>
                )
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="eyebrow !text-[0.62rem]">Macro sum</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-[-0.03em] text-fg tabular">{formatNumber(totalKcal)}</p>
            <p className="font-mono text-[0.7rem] text-muted">kcal</p>
          </div>
        </div>
      </div>

      <ul className="w-full space-y-4">
        {data.map((d) => (
          <li key={d.name} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 font-medium text-fg">
                <span className="size-2.5 rounded-full" style={{ background: d.color }} aria-hidden />
                {d.name}
              </span>
              <span className="font-mono text-xs text-muted tabular">
                <strong className="text-sm font-semibold text-fg">{formatNumber(d.grams)}g</strong> · {d.percent}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${d.percent}%`, background: d.color }} />
            </div>
            <p className="font-mono text-[0.7rem] text-subtle tabular">{formatNumber(d.value)} kcal/day</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
