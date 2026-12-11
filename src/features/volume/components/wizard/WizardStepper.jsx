import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'

// steps: [{ label, state: 'done' | 'active' | 'todo' }]
export default function WizardStepper({ steps }) {
  return (
    <ol className="relative flex w-full items-start justify-between px-space-xs">
      <div aria-hidden="true" className="absolute top-3 right-4 left-4 h-0.5 bg-surface-container-high" />
      {steps.map((step, index) => (
        <li
          key={step.label}
          aria-current={step.state === 'active' ? 'step' : undefined}
          className="relative z-10 flex flex-col items-center gap-space-2xs"
        >
          <div
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full font-mono text-label-mono-sm ring-4 ring-surface-container-lowest',
              step.state === 'done' && 'bg-primary-container text-on-primary shadow-sm',
              step.state === 'active' && 'bg-secondary-container font-semibold text-on-secondary-container shadow-sm',
              step.state === 'todo' && 'bg-surface-container-high text-on-surface-variant',
            )}
          >
            {step.state === 'done' ? <Icon name="check" size={14} /> : index + 1}
          </div>
          <span
            className={cn(
              'text-label-ui',
              step.state === 'done' && 'font-semibold text-primary',
              step.state === 'active' && 'font-semibold text-secondary',
              step.state === 'todo' && 'text-on-surface-variant',
            )}
          >
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  )
}