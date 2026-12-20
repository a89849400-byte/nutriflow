import { useCallback, type ComponentPropsWithRef, type ElementType, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'

type GlassCardProps<T extends ElementType = 'div'> = {
  as?: T
  /** Visual weight of the surface. */
  variant?: 'default' | 'strong' | 'subtle'
  /** Adds a cursor-following highlight and hover lift. */
  interactive?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
} & Omit<ComponentPropsWithRef<T>, 'as'>

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
}

export function GlassCard<T extends ElementType = 'div'>({
  as,
  variant = 'default',
  interactive = false,
  padding = 'md',
  className,
  onPointerMove,
  ...props
}: GlassCardProps<T>) {
  const Component = (as ?? 'div') as ElementType

  const handleMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (interactive) {
        const rect = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`)
      }
      onPointerMove?.(e)
    },
    [interactive, onPointerMove],
  )

  return (
    <Component
      className={cn(
        'glass-sheen relative rounded-[var(--radius-glass)]',
        variant === 'default' && 'glass',
        variant === 'strong' && 'glass-strong',
        variant === 'subtle' && 'glass-subtle',
        interactive &&
          'glass-spotlight transition-[transform,border-color,background-color] duration-300 ease-[var(--ease-glass)] hover:-translate-y-0.5 hover:border-white/15',
        paddings[padding],
        className,
      )}
      onPointerMove={handleMove}
      {...props}
    />
  )
}
