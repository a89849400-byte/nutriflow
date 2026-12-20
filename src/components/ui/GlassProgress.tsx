import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'

interface GlassProgressProps {
  /** 0-100 */
  value: number
  label?: string
  color?: string
  className?: string
  size?: 'sm' | 'md'
}

/** Linear glass progress bar. */
export function GlassProgress({ value, label, color = 'var(--color-accent)', className, size = 'md' }: GlassProgressProps) {
  const reduce = useReducedMotion()
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        'relative w-full overflow-hidden rounded-full bg-white/[0.06] shadow-[inset_0_1px_2px_rgb(0_0_0/0.4)]',
        size === 'sm' ? 'h-1.5' : 'h-2.5',
        className,
      )}
    >
      <motion.div
        className="absolute inset-y-0 start-0 rounded-full"
        style={{
          background: `linear-gradient(90deg, color-mix(in oklab, ${color} 70%, transparent), ${color})`,
          boxShadow: `0 0 12px color-mix(in oklab, ${color} 50%, transparent)`,
        }}
        initial={{ width: reduce ? `${pct}%` : 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: reduce ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}

interface ProgressRingProps {
  /** 0-100 */
  value: number
  size?: number
  stroke?: number
  color?: string
  trackColor?: string
  children?: React.ReactNode
  label?: string
  className?: string
}

/** Animated circular progress indicator. */
export function ProgressRing({
  value,
  size = 120,
  stroke = 10,
  color = 'var(--color-accent)',
  trackColor = 'rgb(255 255 255 / 0.06)',
  children,
  label,
  className,
}: ProgressRingProps) {
  const reduce = useReducedMotion()
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      className={cn('relative inline-grid place-items-center', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - pct / 100) : c }}
          whileInView={{ strokeDashoffset: c * (1 - pct / 100) }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          style={{ filter: `drop-shadow(0 0 6px color-mix(in oklab, ${color} 55%, transparent))` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}
