import { cn } from '@/lib/cn'

export default function SegmentedControl({ name, value, onChange, options, ariaLabel }) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="grid gap-space-xs rounded-sm bg-surface-container p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <label
            key={option.value}
            className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-sm px-space-xs py-1.5 text-center transition-all has-focus-visible:ring-2 has-focus-visible:ring-secondary-container',
                selected
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface',
                )}
            >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="max-w-full truncate text-label-ui font-semibold">{option.label}</span>
            {option.sub && (
              <span className={cn('font-mono text-label-mono-sm', selected && 'text-secondary')}>
                {option.sub}
              </span>
            )}
          </label>
        )
      })}
    </div>
  )
}