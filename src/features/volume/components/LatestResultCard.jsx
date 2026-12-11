import { Card, Icon } from '@/components/ui'
import { EmptyState } from '@/components/feedback'
import { useExportReport } from '@/features/reports'
import { formatSurveyCode } from '@/features/surveys'
import { getErrorMessage } from '@/lib/apiClient'
import { cn } from '@/lib/cn'
import { formatNumber, formatSigned } from '@/lib/formatters'
import { formatBoundaryCode, formatComputationCode, methodLabel } from '../utils'
import ComputationDetails from './ComputationDetails'
import ComputationStatusBadge from './ComputationStatusBadge'

function VolumeTile({ label, icon, iconClass, value, unit, share, barClass }) {
  return (
    <div className="flex flex-col justify-between rounded-sm bg-surface-container-low p-space-sm">
      <div className="flex items-center justify-between text-on-surface-variant">
        <span className="text-label-ui tracking-wider uppercase">{label}</span>
        <Icon name={icon} size={16} className={iconClass} />
      </div>
      <div className="mt-space-xs">
        <span className="font-mono text-label-mono-lg font-semibold text-on-surface">{value}</span>{' '}
        <span className="font-mono text-label-mono-sm text-on-surface-variant">{unit}</span>
      </div>
      {/* Share of fill + cut volume */}
      <div className="mt-space-xs h-1 w-full overflow-hidden rounded-full bg-surface-container-highest">
        <div className={cn('h-full rounded-full', barClass)} style={{ width: `${share}%` }} />
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
      <span>{label}</span>
      <span className="font-mono text-label-mono-sm font-medium text-on-surface">{value}</span>
    </div>
  )
}

export default function LatestResultCard({ computation, projectId, unitLabels }) {
  const exportReport = useExportReport(projectId)

  if (!computation) {
    return (
      <EmptyState
        icon="calculate"
        title="No completed computation yet"
        message="Run a computation below. The latest completed result appears here."
      />
    )
  }

  const { id, method, parameters, results, inputs } = computation
  const fill = results?.fill_volume ?? 0
  const cut = Math.abs(results?.cut_volume ?? 0)
  const gross = fill + cut
  const fillShare = gross > 0 ? (fill / gross) * 100 : 0
  const cutShare = gross > 0 ? (cut / gross) * 100 : 0
  const net = results?.net_volume

  const inputText = [
    inputs?.initial_survey_id != null && `Initial ${formatSurveyCode(inputs.initial_survey_id)}`,
    inputs?.progress_survey_id != null && `Progress ${formatSurveyCode(inputs.progress_survey_id)}`,
    inputs?.site_boundary_id != null && `Site ${formatBoundaryCode(inputs.site_boundary_id)}`,
    inputs?.fill_boundary_id != null && `Fill ${formatBoundaryCode(inputs.fill_boundary_id)}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Card id="latest-result" className="flex scroll-mt-24 flex-col gap-space-md p-space-md">
      <div className="flex items-start justify-between gap-space-xs">
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-space-xs">
            <span className="font-mono text-label-mono-lg font-semibold text-primary">
              {formatComputationCode(id)}
            </span>
            <ComputationStatusBadge status={computation.status} />
          </div>
          <p className="mt-space-2xs text-body-sm text-on-surface-variant">
            {methodLabel(method, parameters, unitLabels.length)}
          </p>
          {inputText && (
            <p className="mt-space-2xs font-mono text-label-mono-sm text-on-surface-variant">{inputText}</p>
          )}
        </div>
        <button
          type="button"
          disabled={exportReport.isPending}
          onClick={() => exportReport.mutate({ computationId: id, format: 'pdf' })}
          className="flex h-8 shrink-0 items-center gap-space-2xs rounded-sm bg-surface-container px-space-sm text-label-ui font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:opacity-60"
        >
          <Icon
            name={exportReport.isPending ? 'progress_activity' : 'picture_as_pdf'}
            size={16}
            className={cn('text-secondary', exportReport.isPending && 'animate-spin')}
          />
          PDF Export
        </button>
      </div>

      {exportReport.isError && (
        <p role="alert" className="text-body-sm text-error">
          {getErrorMessage(exportReport.error)}
        </p>
      )}
      {exportReport.isSuccess && (
        <p role="status" className="font-mono text-label-mono-sm text-on-tertiary-container">
          Saved {exportReport.data.filename}
        </p>
      )}

      <div className="grid grid-cols-2 gap-space-sm">
        <VolumeTile
          label="Fill Volume"
          icon="arrow_upward"
          iconClass="text-on-tertiary-container"
          value={formatSigned(fill)}
          unit={unitLabels.volume}
          share={fillShare}
          barClass="bg-on-tertiary-container"
        />
        <VolumeTile
          label="Cut Volume"
          icon="arrow_downward"
          iconClass="text-error"
          value={formatSigned(-cut)}
          unit={unitLabels.volume}
          share={cutShare}
          barClass="bg-error"
        />
      </div>

      <div className="flex flex-col gap-space-xs rounded-sm bg-surface-container p-space-sm">
        <div className="flex items-center justify-between">
          <span className="text-body-sm text-on-surface-variant">Net Balance (fill − cut)</span>
          <span
            className={cn(
              'font-mono text-label-mono-lg font-semibold',
              net < 0 ? 'text-error' : 'text-secondary',
            )}
          >
            {formatSigned(net)} {unitLabels.volume}
          </span>
        </div>
        <Row
          label="Site Area"
          value={`${formatNumber(results?.site_area)} ${unitLabels.area}`}
        />
        <Row
          label="Fill Area"
          value={`${formatNumber(results?.fill_area)} ${unitLabels.area}`}
        />
      </div>

      <ComputationDetails computation={computation} />
    </Card>
  )
}