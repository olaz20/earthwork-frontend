import { Icon } from '@/components/ui'
import { formatDate, formatTime } from '@/lib/formatters'

function toEntries(object) {
  if (!object || typeof object !== 'object') return []
  return Object.entries(object).map(([key, value]) => {
    let text
    if (value === null || value === undefined) text = '—'
    else if (typeof value === 'object') text = JSON.stringify(value)
    else if (typeof value === 'number') text = String(Number.isInteger(value) ? value : Number(value.toFixed(4)))
    else text = String(value)
    return [key, text]
  })
}

function Section({ title, entries }) {
  if (entries.length === 0) return null
  return (
    <div className="flex flex-col gap-space-2xs">
      <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
        {title}
      </span>
      <dl className="flex flex-col gap-space-2xs">
        {entries.map(([key, value]) => (
          <div key={key} className="flex items-start justify-between gap-space-sm">
            <dt className="font-mono text-label-mono-sm text-on-surface-variant">{key}</dt>
            <dd className="min-w-0 text-right font-mono text-label-mono-sm font-medium break-words text-primary">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

// Shows what the backend reports for a run: resolved parameters and diagnostics.
export default function ComputationDetails({ computation }) {
  const resolved = toEntries(computation.resolved_parameters)
  const diagnostics = toEntries(computation.diagnostics)

  return (
    <details className="group overflow-hidden rounded-sm bg-surface-container-low">
      <summary className="flex cursor-pointer list-none items-center justify-between p-space-sm text-body-md font-semibold text-on-surface select-none">
        <span className="flex items-center gap-space-xs">
          <Icon name="tune" size={18} className="text-secondary" />
          Run details
        </span>
        <Icon
          name="expand_more"
          size={18}
          className="text-outline transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="flex flex-col gap-space-sm p-space-sm pt-0">
        {computation.completed_at && (
          <p className="font-mono text-label-mono-sm text-on-surface-variant">
            Completed {formatDate(computation.completed_at)} {formatTime(computation.completed_at)}
          </p>
        )}
        <Section title="Resolved parameters" entries={resolved} />
        <Section title="Diagnostics" entries={diagnostics} />
        {resolved.length === 0 && diagnostics.length === 0 && (
          <p className="text-body-sm text-on-surface-variant">The backend returned no extra details.</p>
        )}
      </div>
    </details>
  )
}