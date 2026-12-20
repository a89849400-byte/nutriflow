import { useAnimatedNumber } from '@/hooks/useAnimatedNumber'
import { cn, formatNumber } from '@/lib/utils'

interface AnimatedNumberProps {
  value: number
  decimals?: number
  className?: string
  duration?: number
  /** Optional custom formatter for the animated value. */
  format?: (n: number) => string
}

export function AnimatedNumber({ value, decimals = 0, className, duration, format }: AnimatedNumberProps) {
  const { ref, display } = useAnimatedNumber(value, duration)
  const text = format ? format(display) : decimals > 0 ? display.toFixed(decimals) : formatNumber(display)
  const final = format ? format(value) : decimals > 0 ? value.toFixed(decimals) : formatNumber(value)
  return (
    <span ref={ref} className={cn('tabular', className)}>
      <span aria-hidden>{text}</span>
      <span className="sr-only">{final}</span>
    </span>
  )
}
