import { useId, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface GlassTooltipProps {
  content: ReactNode
  children: (props: { 'aria-describedby': string; onFocus: () => void; onBlur: () => void }) => ReactElement
  side?: 'top' | 'bottom'
  className?: string
}

/**
 * Lightweight tooltip shown on hover and keyboard focus.
 * Uses a render prop so the trigger keeps its own semantics.
 */
export function GlassTooltip({ content, children, side = 'top', className }: GlassTooltipProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      {children({ 'aria-describedby': id, onFocus: () => setOpen(true), onBlur: () => setOpen(false) })}
      <span
        id={id}
        role="tooltip"
        className={cn(
          'glass-strong pointer-events-none absolute left-1/2 z-50 w-max max-w-64 -translate-x-1/2 rounded-xl px-3 py-2 text-xs leading-relaxed text-fg/90',
          'transition-[opacity,transform] duration-200 ease-[var(--ease-glass)]',
          side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          open ? 'translate-y-0 opacity-100' : cn('opacity-0', side === 'top' ? 'translate-y-1' : '-translate-y-1'),
          className,
        )}
      >
        {content}
      </span>
    </span>
  )
}
