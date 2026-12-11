import { Icon } from '@/components/ui'
import { formatNumber } from '@/lib/formatters'
import { SURVEY_KIND } from '../constants'
import { formatSurveyCode, sortSurveys } from '../utils'

function Stat({ label, value, accent }) {
  return (
    <div className="flex min-w-0 flex-col rounded-sm bg-surface-container-lowest p-space-xs">
      <span className="truncate text-label-ui text-on-surface-variant">{label}</span>
      <span
        className={`truncate font-mono text-label-mono-md font-semibold ${accent ? 'text-secondary' : 'text-primary'}`}
      >
        {value}
      </span>
    </div>
  )
}

export default function SurveysSummary({ surveys, project, isLoading, onUploadClick }) {
  const totalPoints = surveys.reduce((sum, s) => sum + (s.point_count ?? 0), 0)
  const baseline = sortSurveys(surveys.filter((s) => s.kind === SURVEY_KIND.INITIAL))[0]

  return (
    <section className="flex flex-col gap-space-sm rounded-lg bg-surface-container-low p-space-md shadow-sm">
      <div className="flex items-center justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-space-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-secondary-container" />
            <span className="text-label-ui tracking-wider text-on-surface-variant uppercase">
              Spatial Survey Storage
            </span>
          </div>
          <div className="mt-space-2xs flex flex-wrap items-baseline gap-x-space-xs">
            <h2 className="text-headline-lg-mobile font-semibold text-primary">Topographic Surveys</h2>
            <span className="rounded-xl bg-surface-container px-space-xs py-space-2xs font-mono text-label-mono-sm font-semibold text-secondary">
              {isLoading ? '…' : surveys.length} on record
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onUploadClick}
          className="flex h-9 shrink-0 items-center gap-space-xs rounded-sm bg-secondary-container px-space-md text-body-md font-semibold text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95"
        >
          <Icon name="cloud_upload" size={18} />
          <span>Upload Survey</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-space-xs pt-space-xs">
        <Stat
          label="Total Points"
          value={isLoading ? '—' : formatNumber(totalPoints, { decimals: 0 })}
        />
        <Stat label="Active Baseline" value={baseline ? formatSurveyCode(baseline.id) : '—'} />
        <Stat label="CRS Projection" value={project?.crs ?? '—'} accent />
      </div>
    </section>
  )
}
