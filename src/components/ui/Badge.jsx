import { cn } from '@/lib/cn'

const VARIANTS = {
  neutral: 'bg-surface-container text-primary',
  muted: 'bg-surface-container text-on-surface-variant',
  success: 'bg-tertiary-fixed text-on-tertiary-fixed',
  processing: 'border border-processing-line bg-processing-soft text-processing',
  danger: 'bg-error-container text-on-error-container',
  accent: 'bg-secondary-fixed text-on-secondary-fixed',
}

export default function Badge({ variant = 'neutral', className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-space-2xs rounded-xs px-space-xs py-space-2xs text-label-ui font-semibold',
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
