import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import Field from './Field'

// options: [{ value: 'string', title, subtitle? }]. value is a string ('' = none).
export default function PickerField({
  label,
  aside,
  icon,
  ariaLabel,
  value,
  options,
  onChange,
  error,
  emptyText,
  required,
}) {
  const selected = options.find((option) => option.value === value) ?? null
  const hasOptions = options.length > 0

  return (
    <Field label={label} required={required} aside={aside} error={error}>
      <div
        className={cn(
          'relative flex items-center justify-between gap-space-sm rounded-sm bg-surface-container-low p-space-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-secondary-container',
          error && 'ring-1 ring-error',
        )}
      >
        <div className="flex min-w-0 items-center gap-space-sm">
          <Icon name={icon} size={20} className="shrink-0 text-primary" />
          <div className="flex min-w-0 flex-col">
            {selected ? (
              <>
                <span className="truncate font-mono text-label-mono-md font-semibold text-primary">
                  {selected.title}
                </span>
                {selected.subtitle && (
                  <span className="truncate text-body-sm text-on-surface-variant">{selected.subtitle}</span>
                )}
              </>
            ) : (
              <span className="text-body-sm text-on-surface-variant">{emptyText ?? 'Nothing to choose from'}</span>
            )}
          </div>
        </div>

        {hasOptions && <Icon name="expand_more" size={18} className="shrink-0 text-outline" />}
        {hasOptions && (
          <select
            aria-label={ariaLabel ?? label}
            value={value ?? ''}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.subtitle ? `${option.title} - ${option.subtitle}` : option.title}
              </option>
            ))}
          </select>
        )}
      </div>
    </Field>
  )
}