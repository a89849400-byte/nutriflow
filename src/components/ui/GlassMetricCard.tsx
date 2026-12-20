import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatedNumber } from './AnimatedNumber'
import { GlassCard } from './GlassCard'
import { GlassTooltip } from './GlassTooltip'

interface GlassMetricCardProps {
  label: string
  value: number
  unit?: string
  decimals?: number
  icon?: ReactNode
  caption?: ReactNode
  info?: ReactNode
  /** CSS color used for the icon chip and accent glow. */
  color?: string
  size?: 'md' | 'lg'
  className?: string
  children?: ReactNode
}

export function GlassMetricCard({
  label,
  value,
  unit,
  decimals,
  icon,
  caption,
  info,
  color = 'var(--color-accent)',
  size = 'md',
  className,
  children,
}: GlassMetricCardProps) {
  return (
    <GlassCard interactive className={cn('flex flex-col gap-4 focus-within:z-10 hover:z-10', className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="absolute -end-10 -top-10 size-32 rounded-full opacity-25 blur-3xl" style={{ background: color }} />
      </div>
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {icon && (
            <span
              className="grid size-8 place-items-center rounded-lg border border-white/10 [&_svg]:size-4"
              style={{ background: `color-mix(in oklab, ${color} 16%, transparent)`, color }}
              aria-hidden
            >
              {icon}
            </span>
          )}
          <h3 className="text-sm font-medium text-muted">{label}</h3>
        </div>
        {info && (
          <GlassTooltip content={info}>
            {(p) => (
              <button type="button" className="rounded-full p-1 text-subtle transition-colors hover:text-fg" aria-label={`About ${label}`} {...p}>
                <Info className="size-4" />
              </button>
            )}
          </GlassTooltip>
        )}
      </div>
      <p className="relative flex items-baseline gap-1.5">
        <AnimatedNumber
          value={value}
          decimals={decimals}
          className={cn('font-semibold tracking-[-0.035em] text-fg', size === 'lg' ? 'text-5xl sm:text-6xl' : 'text-3xl sm:text-4xl')}
        />
        {unit && <span className="font-mono text-sm text-muted">{unit}</span>}
      </p>
      {caption && <div className="relative text-xs leading-relaxed text-muted">{caption}</div>}
      {children}
    </GlassCard>
  )
}
