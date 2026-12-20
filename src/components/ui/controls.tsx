import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/* --------------------------------- Option -------------------------------- */

type OptionCardProps = Omit<ComponentPropsWithRef<'input'>, 'type'> & {
  title: string
  description?: ReactNode
  icon?: ReactNode
  meta?: ReactNode
}

/**
 * Selectable glass card backed by a real radio input, so arrow-key
 * navigation and form semantics work natively.
 */
export function OptionCard({ title, description, icon, meta, className, checked, ...props }: OptionCardProps) {
  return (
    <label
      className={cn(
        'group glass-sheen relative flex cursor-pointer items-start gap-4 rounded-2xl border p-4 transition-[background-color,border-color,box-shadow] duration-200 sm:p-5',
        checked
          ? 'border-white/25 bg-white/[0.08] shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_12px_32px_-16px_rgb(139_92_246/0.6)]'
          : 'border-white/[0.07] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.045]',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-ink-950',
        className,
      )}
    >
      <input type="radio" className="sr-only" checked={checked} {...props} />
      {icon && (
        <span
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-xl border transition-colors [&_svg]:size-5',
            checked ? 'border-accent/40 bg-accent/20 text-accent-soft' : 'border-white/10 bg-white/[0.04] text-muted group-hover:text-fg',
          )}
          aria-hidden
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-3">
          <span className="font-medium text-fg">{title}</span>
          {meta && <span className="font-mono text-xs text-muted">{meta}</span>}
        </span>
        {description && <span className="mt-1 block text-sm leading-relaxed text-muted">{description}</span>}
      </span>
      <span
        className={cn(
          'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-all',
          checked ? 'border-transparent bg-fg text-ink-950' : 'border-white/20',
        )}
        aria-hidden
      >
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
    </label>
  )
}

/* --------------------------------- Slider -------------------------------- */

type GlassSliderProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'value'> & {
  value: number
  min: number
  max: number
  label: string
  valueLabel?: ReactNode
}

export function GlassSlider({ value, min, max, label, valueLabel, id, className, ...props }: GlassSliderProps) {
  const fill = max === min ? 100 : ((value - min) / (max - min)) * 100
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-fg/90">
          {label}
        </label>
        {valueLabel && <span className="font-mono text-sm text-fg tabular">{valueLabel}</span>}
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        className="range-glass w-full"
        style={{ ['--fill' as string]: `${fill}%` }}
        {...props}
      />
    </div>
  )
}

/* ---------------------------- Segmented control --------------------------- */

interface SegmentedProps<T extends string> {
  value: T
  onChange: (value: T) => void
  options: readonly { value: T; label: string; disabled?: boolean }[]
  label: string
  className?: string
}

export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('glass-subtle inline-flex rounded-full p-1', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              'h-9 flex-1 rounded-full px-4 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40',
              active ? 'bg-white/[0.1] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]' : 'text-muted hover:text-fg',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* -------------------------------- Skeleton -------------------------------- */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-xl', className)} aria-hidden />
}

/* ---------------------------------- Badge --------------------------------- */

export function Badge({ children, className, tone = 'neutral' }: { children: ReactNode; className?: string; tone?: 'neutral' | 'success' | 'warning' | 'accent' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        tone === 'neutral' && 'border-white/10 bg-white/[0.04] text-muted',
        tone === 'success' && 'border-success/25 bg-success/10 text-success',
        tone === 'warning' && 'border-warning/25 bg-warning/10 text-warning',
        tone === 'accent' && 'border-accent/30 bg-accent/10 text-accent-soft',
        className,
      )}
    >
      {children}
    </span>
  )
}
