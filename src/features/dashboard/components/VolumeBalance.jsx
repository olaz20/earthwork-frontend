import { Link } from 'react-router-dom'
import { Badge, Button, Card, Icon, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { PATHS } from '@/config/paths'
import { cn } from '@/lib/cn'
import { formatDate, formatDateShort, formatNumber, formatSigned } from '@/lib/formatters'

function netLabel(net) {
  if (net > 0) return 'Net Fill'
  if (net < 0) return 'Net Cut'
  return 'Balanced'
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function Loading() {
  return (
    <div className="flex flex-col gap-space-xs">
      <div className="grid grid-cols-2 gap-space-xs">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-36" />
    </div>
  )
}

export default function VolumeBalance({ summary, isLoading, error, onRetry, unitLabels }) {
  const latest = summary?.latest
  const hasData = Boolean(summary?.has_data && latest)

  let body
  if (isLoading) {
    body = <Loading />
  } else if (error) {
    body = <ErrorState title="Could not load volume balance" message={error.message} onRetry={onRetry} />
  } else if (!hasData) {
    body = (
      <EmptyState
        icon="calculate"
        title="No volume results yet"
        message="Upload an initial and a progress survey, then run a computation to see cut and fill."
        action={
          <Button as={Link} to={PATHS.volume} variant="primary">
            Run volume computation
          </Button>
        }
      />
    )
  } else {
    // percent_complete_area is assumed to be 0-100; verify against the live API.
    const pct = clamp(Number(summary.percent_complete_area ?? 0), 0, 100)
    const net = latest.net_volume

    body = (
      <>
        <div className="grid grid-cols-2 gap-space-xs">
          <Card className="flex flex-col justify-between p-space-md">
            <div className="flex items-center justify-between">
              <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
                Fill Volume
              </span>
              <Icon name="south_east" size={18} className="text-tertiary-container" />
            </div>
            <div className="mt-space-sm">
              <div className="font-mono text-label-mono-lg leading-tight font-semibold text-on-tertiary-container">
                {formatSigned(latest.fill_volume)}
              </div>
              <span className="font-mono text-label-mono-sm text-on-surface-variant">
                {unitLabels.volume} placed
              </span>
            </div>
          </Card>

          <Card className="flex flex-col justify-between p-space-md">
            <div className="flex items-center justify-between">
              <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
                Cut Volume
              </span>
              <Icon name="north_east" size={18} className="text-error" />
            </div>
            <div className="mt-space-sm">
              {/* Shown as a negative number like the design, whatever sign the API uses. */}
              <div className="font-mono text-label-mono-lg leading-tight font-semibold text-error">
                {formatSigned(-Math.abs(latest.cut_volume ?? 0))}
              </div>
              <span className="font-mono text-label-mono-sm text-on-surface-variant">
                {unitLabels.volume} excavated
              </span>
            </div>
          </Card>
        </div>

        <Card className="flex flex-col gap-space-sm p-space-md">
          <div className="flex items-start justify-between gap-space-sm">
            <div className="flex min-w-0 flex-col">
              <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
                Net Differential
              </span>
              <div className="mt-space-2xs flex flex-wrap items-baseline gap-x-space-xs gap-y-space-2xs">
                <span
                  className={cn(
                    'font-mono text-headline-lg-mobile font-semibold tracking-tight text-primary',
                  )}
                >
                  {formatSigned(net)}
                </span>
                <span className="font-mono text-label-mono-sm text-on-surface-variant">
                  {unitLabels.volume}
                </span>
                <Badge variant="accent">{netLabel(net)}</Badge>
              </div>
            </div>
            <div className="flex shrink-0 flex-col text-right">
              <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
                Fill Footprint
              </span>
              <span className="mt-space-2xs font-mono text-label-mono-md font-semibold text-primary">
                {formatNumber(latest.fill_area, { decimals: 0 })} {unitLabels.area}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-space-2xs pt-space-xs">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="text-body-sm">Area Completion</span>
              <span className="font-mono text-label-mono-sm font-semibold text-primary">
                {pct.toFixed(1)}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Area completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              className="flex h-2 w-full overflow-hidden rounded-full bg-surface-container"
            >
              <div
                className="h-full bg-secondary-container transition-[width] duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-space-xs pt-space-2xs font-mono text-label-mono-sm text-on-surface-variant">
              <span className="truncate">Base {formatDate(summary.initial_survey_date)}</span>
              <span className="shrink-0 font-medium text-secondary">
                {summary.computed_surveys ?? 0}/{summary.progress_surveys ?? 0} surveys computed
              </span>
            </div>
          </div>
        </Card>
      </>
    )
  }

  return (
    <section className="flex flex-col gap-space-xs">
      <div className="flex items-center justify-between gap-space-xs px-space-2xs">
        <div className="flex items-center gap-space-xs">
          <h2 className="text-headline-md font-semibold text-primary">Volume Balance</h2>
          {hasData && latest.method && <Badge variant="muted">LATEST {latest.method.toUpperCase()}</Badge>}
        </div>
        {hasData && summary.last_survey_date && (
          <span className="font-mono text-label-mono-sm text-on-surface-variant">
            {formatDateShort(summary.last_survey_date)} vs Base
          </span>
        )}
      </div>
      {body}
    </section>
  )
}
