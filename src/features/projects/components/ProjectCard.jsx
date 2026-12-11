import { Badge, Card, Icon } from '@/components/ui'
import { getCrsLabel } from '@/constants/crs'
import { getUnitLabels } from '@/constants/units'
import { formatDate } from '@/lib/formatters'
import { formatProjectCode } from '../utils'

function IconButton({ label, icon, onClick, danger }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={
        danger
          ? 'flex h-8 w-8 items-center justify-center rounded-sm bg-error-container text-on-error-container transition-opacity hover:opacity-90'
          : 'flex h-8 w-8 items-center justify-center rounded-sm bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container'
      }
    >
      <Icon name={icon} size={16} />
    </button>
  )
}

export default function ProjectCard({ project, isActive, onView, onEdit, onDelete }) {
  const unit = getUnitLabels(project.unit)

  return (
    <Card className="flex flex-col gap-space-xs p-space-sm">
      <div className="flex items-start justify-between gap-space-xs">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-space-xs">
            <span className="min-w-0 truncate text-headline-md font-semibold text-primary">
              {project.name}
            </span>
            {isActive && (
              <Badge variant="accent" className="shrink-0">
                ACTIVE
              </Badge>
            )}
          </div>
          <span className="font-mono text-label-mono-sm text-outline">
            ID: {formatProjectCode(project.id)}
          </span>
        </div>
        <span className="shrink-0 rounded-xs bg-surface-container px-space-xs py-0.5 font-mono text-label-mono-sm font-medium text-on-primary-fixed-variant">
          {unit.volume} ({unit.label})
        </span>
      </div>

      <div className="flex items-center justify-between gap-space-xs pt-space-2xs text-on-surface-variant">
        <div className="flex min-w-0 items-center gap-space-2xs">
          <Icon name="explore" size={15} className="shrink-0 text-secondary" />
          <span className="truncate font-mono text-label-mono-sm">{getCrsLabel(project.crs)}</span>
        </div>
        <span className="shrink-0 font-mono text-label-mono-sm text-outline">
          {formatDate(project.created_at)}
        </span>
      </div>

      <div className="flex items-center justify-end gap-space-xs pt-space-2xs">
        <IconButton label={`Open ${project.name}`} icon="visibility" onClick={() => onView(project)} />
        <IconButton label={`Edit ${project.name}`} icon="edit" onClick={() => onEdit(project)} />
        <IconButton
          label={`Delete ${project.name}`}
          icon="delete"
          danger
          onClick={() => onDelete(project)}
        />
      </div>
    </Card>
  )
}