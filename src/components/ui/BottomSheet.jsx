import { useEffect, useId } from 'react'
import { cn } from '@/lib/cn'
import Icon from './Icon'

const TONES = {
  accent: 'bg-secondary-fixed text-secondary',
  danger: 'bg-error-container text-on-error-container',
}

export default function BottomSheet({ open, onClose, title, subtitle, icon, tone = 'accent', children }) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-70 flex flex-col justify-end bg-primary-container/60 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-sheet-up pb-safe mx-auto flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-y-auto rounded-t-lg bg-surface-container-lowest shadow-[0_20px_25px_-5px_rgba(20,43,74,0.16),0_8px_10px_-6px_rgba(20,43,74,0.08)]"
      >
        <div className="flex w-full items-center justify-center pt-space-xs pb-space-2xs">
          <div className="h-1 w-10 rounded-full bg-surface-variant" />
        </div>

        <div className="flex items-center justify-between gap-space-sm px-space-md pb-space-xs">
          <div className="flex min-w-0 items-center gap-space-xs">
            {icon && (
              <div
                className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-md', TONES[tone])}
              >
                <Icon name={icon} size={18} />
              </div>
            )}
            <div className="min-w-0">
              <h2 id={titleId} className="truncate text-headline-lg-mobile font-semibold text-primary">
                {title}
              </h2>
              {subtitle && <p className="truncate text-body-sm text-on-surface-variant">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant transition-colors hover:bg-surface-container-high"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  )
}