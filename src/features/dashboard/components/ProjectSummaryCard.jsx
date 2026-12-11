import { Badge, Card, Icon } from '@/components/ui'
import { getUnitLabels } from '@/constants/units'
import { formatDate } from '@/lib/formatters'

function MetaItem({ icon, children }) {
  return (
    <div className="flex items-center gap-space-2xs">
      <Icon name={icon} size={14} className="text-secondary" />
      <span className="font-mono text-label-mono-sm">{children}</span>
    </div>
  )
}

export default function ProjectSummaryCard({ project }) {
  const unit = getUnitLabels(project.unit)

  return (
    <Card className="relative flex flex-col gap-space-xs overflow-hidden p-space-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-6 text-primary opacity-5"
      >
        <Icon name="terrain" size={130} />
      </div>

      <div className="relative z-10 flex items-start justify-between gap-space-xs">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-space-xs">
            <Badge variant="neutral">ACTIVE PRJ</Badge>
            {/* The API has no project code, so this label is derived from the numeric id. */}
            <span className="font-mono text-label-mono-sm text-on-surface-variant">
              PRJ-{String(project.id).padStart(4, '0')}
            </span>
          </div>
          <h2 className="mt-space-2xs truncate text-headline-lg-mobile font-semibold text-primary">
            {project.name}
          </h2>
        </div>
        <button
          type="button"
          aria-label="Project settings"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-surface-container text-on-surface-variant transition-colors hover:text-primary"
        >
          <Icon name="more_vert" size={18} />
        </button>
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-x-space-md gap-y-space-2xs pt-space-xs text-on-surface-variant">
        <MetaItem icon="explore">{project.crs}</MetaItem>
        <MetaItem icon="straighten">
          {unit.label} ({unit.volume})
        </MetaItem>
        <MetaItem icon="calendar_today">{formatDate(project.created_at)}</MetaItem>
      </div>
    </Card>
  )
}
