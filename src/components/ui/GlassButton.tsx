import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  [
    'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium',
    'transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[var(--ease-glass)]',
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45',
    '[&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-[linear-gradient(180deg,#9d74ff,#7c4dff)] text-white',
          'shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_1px_2px_rgb(0_0_0/0.3),0_8px_24px_-8px_rgb(139_92_246/0.65)]',
          'hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.32),0_1px_2px_rgb(0_0_0/0.3),0_12px_32px_-8px_rgb(139_92_246/0.8)] hover:brightness-110',
        ],
        secondary: [
          'glass text-fg hover:border-white/20 hover:bg-white/[0.07]',
        ],
        ghost: 'text-muted hover:bg-white/[0.05] hover:text-fg',
        light: [
          'bg-fg text-ink-950 shadow-[inset_0_-1px_0_rgb(0_0_0/0.12),0_8px_24px_-10px_rgb(255_255_255/0.4)] hover:bg-white',
        ],
        danger: 'border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-11 px-5 text-sm',
        lg: 'h-13 px-7 text-[0.95rem]',
        icon: 'size-10',
        'icon-sm': 'size-8 [&_svg]:size-3.5',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export type GlassButtonProps = ComponentPropsWithRef<'button'> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean
  }

export function GlassButton({ className, variant, size, loading, disabled, children, type = 'button', ...props }: GlassButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
