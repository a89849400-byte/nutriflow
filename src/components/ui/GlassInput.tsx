import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export const fieldBase = cn(
  'w-full rounded-xl border border-white/[0.09] bg-ink-950/40 text-fg placeholder:text-subtle',
  'shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] transition-[border-color,background-color,box-shadow] duration-200',
  'hover:border-white/15 focus:border-accent-2/60 focus:bg-ink-950/60 focus:outline-none focus:ring-4 focus:ring-accent-2/10',
  'aria-[invalid=true]:border-danger/60 aria-[invalid=true]:focus:ring-danger/10',
)

interface FieldShellProps {
  id: string
  label: ReactNode
  hint?: ReactNode
  error?: string
  optional?: boolean
  children: ReactNode
  className?: string
}

export function FieldShell({ id, label, hint, error, optional, children, className }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm font-medium text-fg/90">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-subtle">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export type GlassInputProps = ComponentPropsWithRef<'input'> & {
  label: ReactNode
  hint?: ReactNode
  error?: string
  optional?: boolean
  /** Unit or adornment rendered at the end of the field. */
  suffix?: ReactNode
  containerClassName?: string
}

export function GlassInput({ label, hint, error, optional, suffix, id, className, containerClassName, ...props }: GlassInputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error} optional={optional} className={containerClassName}>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldBase, 'h-12 px-4 text-base tabular', suffix && 'pe-14', className)}
          {...props}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center font-mono text-xs text-muted">
            {suffix}
          </span>
        )}
      </div>
    </FieldShell>
  )
}

export type GlassTextareaProps = ComponentPropsWithRef<'textarea'> & {
  label: ReactNode
  hint?: ReactNode
  error?: string
  optional?: boolean
}

export function GlassTextarea({ label, hint, error, optional, id, className, ...props }: GlassTextareaProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error} optional={optional}>
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(fieldBase, 'min-h-24 resize-y px-4 py-3 text-sm leading-relaxed', className)}
        {...props}
      />
    </FieldShell>
  )
}
