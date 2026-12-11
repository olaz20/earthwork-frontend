import { cn } from '@/lib/cn'

// Label + control + error/hint. Pass htmlFor for inputs; leave it out for radio groups.
export default function Field({ label, required, htmlFor, aside, error, hint, children, className }) {
  const LabelTag = htmlFor ? 'label' : 'span'
  return (
    <div className={cn('flex flex-col gap-space-2xs', className)}>
      <div className="flex items-center justify-between gap-space-xs">
        <LabelTag
          htmlFor={htmlFor}
          className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase"
        >
          {label}
          {required && <span className="text-error"> *</span>}
        </LabelTag>
        {aside}
      </div>
      {children}
      {hint && !error && <p className="text-body-sm text-on-surface-variant">{hint}</p>}
      {error && (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  )
}