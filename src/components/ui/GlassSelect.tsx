import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FieldShell, fieldBase } from './GlassInput'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export type GlassSelectProps = Omit<ComponentPropsWithRef<'select'>, 'children'> & {
  label: ReactNode
  options: readonly SelectOption[]
  placeholder?: string
  hint?: ReactNode
  error?: string
  optional?: boolean
}

/** Native <select> for full keyboard/screen-reader support, styled as glass. */
export function GlassSelect({ label, options, placeholder, hint, error, optional, id, className, ...props }: GlassSelectProps) {
  const autoId = useId()
  const selectId = id ?? autoId
  return (
    <FieldShell id={selectId} label={label} hint={hint} error={error} optional={optional}>
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
          className={cn(fieldBase, 'h-12 cursor-pointer appearance-none ps-4 pe-10 text-base [&>option]:bg-ink-900', className)}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </div>
    </FieldShell>
  )
}
