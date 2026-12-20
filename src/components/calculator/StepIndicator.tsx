import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GlassProgress } from '@/components/ui/GlassProgress'

export interface StepMeta {
  title: string
  short: string
}

interface StepIndicatorProps {
  steps: readonly StepMeta[]
  current: number
  /** Highest step index reachable by clicking the header. */
  onStepClick?: (index: number) => void
}

export function StepIndicator({ steps, current, onStepClick }: StepIndicatorProps) {
  const progress = ((current + 1) / steps.length) * 100

  return (
    <div className="mb-8">
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="eyebrow">
          Step {current + 1} of {steps.length}
        </span>
        <span className="font-medium text-fg/85">{steps[current]?.title}</span>
      </div>
      <GlassProgress value={progress} label={`Step ${current + 1} of ${steps.length}: ${steps[current]?.title}`} color="var(--color-accent-2)" size="sm" />

      <ol className="mt-4 grid grid-cols-4 gap-2" aria-label="Calculator steps">
        {steps.map((step, i) => {
          const done = i < current
          const active = i === current
          const clickable = onStepClick && i < current
          return (
            <li key={step.short}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(i)}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-start text-xs transition-colors',
                  clickable ? 'cursor-pointer hover:bg-white/[0.04]' : 'cursor-default',
                  active ? 'text-fg' : done ? 'text-muted' : 'text-subtle',
                )}
              >
                <span
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-full border font-mono text-[0.7rem] transition-colors',
                    active && 'border-accent-2/60 bg-accent-2/15 text-accent-2',
                    done && 'border-success/40 bg-success/15 text-success',
                    !active && !done && 'border-white/10 bg-white/[0.03] text-subtle',
                  )}
                >
                  {done ? <Check className="size-3" strokeWidth={3} aria-hidden /> : i + 1}
                </span>
                <span className="hidden truncate font-medium sm:inline">{step.short}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
