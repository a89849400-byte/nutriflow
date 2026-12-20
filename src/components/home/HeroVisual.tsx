import { motion, useReducedMotion } from 'motion/react'
import { Beef, Droplet, Flame, Wheat } from 'lucide-react'
import { cn } from '@/lib/utils'

/* Illustrative example metrics — not a user calculation. */
const EXAMPLE = { kcal: 2450, protein: 150, carbs: 280, fat: 75 }

const rings = [
  { r: 132, color: 'var(--color-protein)', pct: 0.25, label: 'Protein' },
  { r: 112, color: 'var(--color-carbs)', pct: 0.46, label: 'Carbs' },
  { r: 92, color: 'var(--color-fat)', pct: 0.28, label: 'Fat' },
]

function Orb() {
  const reduce = useReducedMotion()
  const size = 320
  const c = size / 2
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      {/* Glow */}
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgb(139_92_246/0.35),rgb(56_189_248/0.12)_60%,transparent)] blur-2xl" />
      {/* Glass disc */}
      <div className="glass-sheen absolute inset-[22%] rounded-full border border-white/10 bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.14),rgb(255_255_255/0.02)_55%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_30px_60px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl" />

      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 size-full -rotate-90" aria-hidden>
        {rings.map((ring, i) => {
          const circ = 2 * Math.PI * ring.r
          return (
            <g key={ring.label}>
              <circle cx={c} cy={c} r={ring.r} fill="none" stroke="rgb(255 255 255 / 0.05)" strokeWidth={9} />
              <motion.circle
                cx={c}
                cy={c}
                r={ring.r}
                fill="none"
                stroke={ring.color}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: reduce ? circ * (1 - ring.pct * 1.9) : circ }}
                animate={{ strokeDashoffset: circ * (1 - ring.pct * 1.9) }}
                transition={{ duration: 1.6, delay: 0.3 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                style={{ filter: `drop-shadow(0 0 8px ${ring.color})` }}
              />
            </g>
          )
        })}
      </svg>

      {/* Orbiting dashes */}
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 size-full animate-spin-slow" aria-hidden>
        <circle cx={c} cy={c} r={152} fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth={1} strokeDasharray="2 10" />
        <circle cx={c} cy={8} r={3} fill="#f8fafc" />
      </svg>

      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="eyebrow !text-[0.62rem]">Daily energy</p>
          <p className="mt-1 text-4xl font-semibold tracking-[-0.04em] tabular">2,450</p>
          <p className="font-mono text-xs text-muted">kcal / day</p>
        </div>
      </div>
    </div>
  )
}

interface FloatCardProps {
  icon: React.ReactNode
  label: string
  value: string
  unit: string
  color: string
  pct: number
  className?: string
  delay?: number
  floatClass?: string
}

function FloatCard({ icon, label, value, unit, color, pct, className, delay = 0, floatClass = 'animate-float' }: FloatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      <div className={cn('glass glass-sheen w-full rounded-2xl p-3.5 sm:w-44', floatClass)} style={{ animationDelay: `${delay}s` }}>
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md [&_svg]:size-3.5" style={{ background: `color-mix(in oklab, ${color} 18%, transparent)`, color }}>
            {icon}
          </span>
          <span className="text-xs text-muted">{label}</span>
        </div>
        <p className="mt-2 flex items-baseline gap-1">
          <span className="text-2xl font-semibold tracking-[-0.03em] tabular">{value}</span>
          <span className="font-mono text-[0.7rem] text-muted">{unit}</span>
        </p>
        <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: color }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 1.2, delay: delay + 0.3, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </motion.div>
  )
}

export function HeroVisual() {
  const cards = [
    { icon: <Flame />, label: 'Daily energy', value: '2,450', unit: 'kcal', color: 'var(--color-accent-2)', pct: 82 },
    { icon: <Beef />, label: 'Protein', value: String(EXAMPLE.protein), unit: 'g', color: 'var(--color-protein)', pct: 68 },
    { icon: <Wheat />, label: 'Carbohydrates', value: String(EXAMPLE.carbs), unit: 'g', color: 'var(--color-carbs)', pct: 76 },
    { icon: <Droplet />, label: 'Fats', value: String(EXAMPLE.fat), unit: 'g', color: 'var(--color-fat)', pct: 54 },
  ]

  return (
    <figure className="relative" aria-label="Illustrative example of a NutriFlow nutrition plan: 2,450 kcal, 150 g protein, 280 g carbohydrates and 75 g fats.">
      {/* Desktop: floating composition */}
      <div className="relative hidden h-[520px] lg:block">
        <div className="absolute inset-0 grid place-items-center">
          <div className="w-[340px]">
            <Orb />
          </div>
        </div>
        <FloatCard {...cards[0]} className="absolute left-0 top-10" delay={0.5} />
        <FloatCard {...cards[1]} className="absolute right-0 top-20" delay={0.65} floatClass="animate-float-slow" />
        <FloatCard {...cards[2]} className="absolute bottom-16 left-4" delay={0.8} floatClass="animate-float-slow" />
        <FloatCard {...cards[3]} className="absolute bottom-6 right-6" delay={0.95} />
      </div>

      {/* Mobile / tablet: stacked composition */}
      <div className="lg:hidden">
        <div className="mx-auto max-w-[280px]">
          <Orb />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {cards.map((card, i) => (
            <FloatCard key={card.label} {...card} delay={0.3 + i * 0.1} floatClass="" />
          ))}
        </div>
      </div>

      <figcaption className="mt-4 text-center font-mono text-[0.7rem] uppercase tracking-[0.14em] text-subtle lg:mt-0">
        Illustrative example · not your results
      </figcaption>
    </figure>
  )
}
