import { Card, Icon } from '@/components/ui'
import { formatSurveyCode } from '@/features/surveys'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber } from '@/lib/formatters'
import { BOUNDARY_KIND, BOUNDARY_KIND_LABEL } from '../constants'
import { formatBoundaryCode } from '../utils'

export default function BoundaryCard({ boundary, onView, onDelete }) {
  const isSite = boundary.kind === BOUNDARY_KIND.SITE
  const code = formatBoundaryCode(boundary.id)

  return (
    <Card className="flex flex-col gap-space-sm p-space-md">
      <div className="flex items-start justify-between gap-space-xs">
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-space-xs">
            <span className="font-mono text-label-mono-md font-semibold text-primary">{code}</span>
            <span
              className={cn(
                'rounded-xs px-space-xs py-space-2xs text-label-ui font-semibold',
                isSite
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed',
              )}
            >
              {BOUNDARY_KIND_LABEL[boundary.kind] ?? boundary.kind}
            </span>
          </div>
          <span className="mt-space-2xs truncate font-mono text-label-mono-sm text-on-surface-variant">
            {boundary.survey_id != null
              ? `Linked to ${formatSurveyCode(boundary.survey_id)}`
              : 'Not linked to a survey'}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className="font-mono text-label-mono-md font-semibold text-primary">
            {formatNumber(boundary.vertex_count, { decimals: 0 })} vtx
          </span>
          <span className="font-mono text-label-mono-sm text-on-surface-variant">{boundary.recorded_on}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-space-xs rounded-sm bg-surface-container-low px-space-sm py-space-xs">
        <span className="flex min-w-0 items-center gap-space-2xs text-label-ui text-on-surface-variant">
          <Icon name="crop_free" size={14} className="text-secondary" />
          <span className="truncate">Added {formatDate(boundary.created_at)}</span>
        </span>
        <div className="flex shrink-0 items-center gap-space-xs">
          <button
            type="button"
            onClick={() => onView(boundary)}
            aria-label={`View ${code}`}
            className="flex h-7 items-center gap-space-2xs rounded-xs bg-surface-container-high px-space-sm text-label-ui text-on-surface transition-colors hover:bg-surface-dim"
          >
            <Icon name="visibility" size={14} />
            <span>View</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(boundary)}
            aria-label={`Delete ${code}`}
            className="flex h-7 w-7 items-center justify-center rounded-xs bg-error-container text-on-error-container transition-opacity hover:opacity-80"
          >
            <Icon name="delete" size={15} />
          </button>
        </div>
      </div>
    </Card>
  )
}