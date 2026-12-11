import { Icon } from '@/components/ui'
import { getUnitLabels } from '@/constants/units'
import { formatTime } from '@/lib/formatters'
import { formatComputationCode, methodLabel } from '../utils'

// `active` = computations that are pending or running, newest first.
export default function ActiveRunBanner({ active, project }) {
  if (active.length === 0) return null
  const run = active[0]
  const lengthUnit = getUnitLabels(project?.unit).length

  return (
    <section
      aria-live="polite"
      className="relative flex w-full items-center justify-between overflow-hidden rounded-lg bg-primary-container p-space-md text-on-primary shadow-md"
    >
      <div className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-secondary-container/10 blur-xl" />
      <div className="z-10 flex min-w-0 items-center gap-space-md">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface/10">
          <Icon name="progress_activity" size={20} className="animate-spin text-secondary-container" />
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-space-xs">
            <span className="font-mono text-label-mono-sm font-semibold text-secondary-container uppercase">
              {formatComputationCode(run.id)} {run.status}
            </span>
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-secondary-container" />
          </div>
          <p className="truncate text-body-sm text-surface-container-high">
            {methodLabel(run.method, run.parameters, lengthUnit)} · started {formatTime(run.created_at)}
          </p>
        </div>
      </div>
      {active.length > 1 && (
        <span className="z-10 shrink-0 rounded-xs bg-surface/10 px-space-xs py-space-2xs pl-space-xs font-mono text-label-mono-sm text-surface-bright">
          +{active.length - 1} more
        </span>
      )}
    </section>
  )
}