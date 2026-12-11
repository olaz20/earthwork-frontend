import { Card, Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber } from '@/lib/formatters'
import { SURVEY_KIND, SURVEY_KIND_LABEL } from '../constants'
import { formatSurveyCode } from '../utils'

export default function SurveyCard({ survey, selected, onView, onDelete }) {
  const isInitial = survey.kind === SURVEY_KIND.INITIAL
  const code = formatSurveyCode(survey.id)

  return (
    <Card className="relative flex flex-col gap-space-sm overflow-hidden p-space-md transition-all">
      {selected && (
        <div aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-1 bg-secondary-container" />
      )}

      <div className="flex items-start justify-between gap-space-xs">
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center gap-space-xs">
            <span className="font-mono text-label-mono-md font-semibold text-primary">{code}</span>
            <span
              className={cn(
                'rounded-xs px-space-xs py-space-2xs text-label-ui font-semibold',
                isInitial
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-secondary-fixed text-on-secondary-fixed',
              )}
            >
              {SURVEY_KIND_LABEL[survey.kind] ?? survey.kind}
            </span>
            {selected && (
              <span className="rounded-xs bg-surface-container px-space-xs py-space-2xs text-label-ui font-semibold text-secondary">
                Previewing
              </span>
            )}
          </div>
          <span className="mt-space-2xs truncate font-mono text-label-mono-sm text-on-surface-variant">
            {survey.source_filename ?? 'No file name'}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className="font-mono text-label-mono-md font-semibold text-primary">
            {formatNumber(survey.point_count, { decimals: 0 })} pts
          </span>
          <span className="font-mono text-label-mono-sm text-on-surface-variant">{survey.surveyed_on}</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-space-xs rounded-sm bg-surface-container-low px-space-sm py-space-xs">
        <span className="flex min-w-0 items-center gap-space-2xs text-label-ui text-on-surface-variant">
          <Icon
            name={isInitial ? 'lock' : 'check_circle'}
            size={14}
            className={isInitial ? 'text-secondary' : 'text-on-tertiary-container'}
          />
          <span className="truncate">
            {isInitial ? 'Baseline survey' : `Uploaded ${formatDate(survey.created_at)}`}
          </span>
        </span>
        <div className="flex shrink-0 items-center gap-space-xs">
          <button
            type="button"
            onClick={() => onView(survey)}
            aria-label={`Preview ${code}`}
            className={cn(
              'flex h-7 items-center gap-space-2xs rounded-xs px-space-sm text-label-ui transition-colors',
              selected
                ? 'bg-primary text-on-primary hover:bg-primary-container'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-dim',
            )}
          >
            <Icon name="visibility" size={14} />
            <span>View</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(survey)}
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