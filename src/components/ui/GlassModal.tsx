import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GlassButton } from './GlassButton'

interface GlassModalProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  className?: string
}

/**
 * Built on the native <dialog> element: focus trapping, Escape-to-close,
 * inert background and top-layer rendering come for free.
 */
export function GlassModal({ open, onClose, title, description, children, footer, className }: GlassModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // Backdrop click: the dialog itself (not its content) is the target.
        if (e.target === e.currentTarget) onClose()
      }}
      className={cn(
        'glass-strong glass-sheen m-auto w-[calc(100%-2rem)] max-w-lg rounded-[var(--radius-glass-lg)] p-0 text-fg',
        'backdrop:bg-ink-950/70 backdrop:backdrop-blur-sm',
        'open:animate-[modal-in_260ms_var(--ease-glass)]',
        className,
      )}
    >
      {open && (
        <div className="relative p-6 sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="text-lg font-semibold tracking-tight">
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-1.5 text-sm leading-relaxed text-muted">
                  {description}
                </p>
              )}
            </div>
            <GlassButton variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close dialog" className="-me-2 -mt-1">
              <X />
            </GlassButton>
          </div>
          {children}
          {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
        </div>
      )}
      <style>{`@keyframes modal-in{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}`}</style>
    </dialog>
  )
}
