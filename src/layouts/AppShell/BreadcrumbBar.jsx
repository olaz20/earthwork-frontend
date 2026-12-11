import { Link, useMatches } from 'react-router-dom'
import { Icon } from '@/components/ui'
import { PATHS } from '@/config/paths'
import { useActiveProject } from '@/features/projects'

export default function BreadcrumbBar() {
  const { project } = useActiveProject()
  const matches = useMatches()
  // Each route declares `handle: { title }`; use the deepest one.
  const title = [...matches].reverse().find((m) => m.handle?.title)?.handle.title ?? ''

  return (
    <div className="flex items-center justify-between gap-space-sm pr-space-2xs pl-space-xs text-on-surface-variant">
      <div className="flex min-w-0 items-center gap-space-xs">
        <Link to={PATHS.projects} className="font-mono text-label-mono-sm font-medium text-secondary">
          PROJECTS
        </Link>
        <Icon name="chevron_right" size={14} className="text-outline" />
        <h1 className="truncate text-headline-md font-semibold text-on-surface">{title}</h1>
      </div>
      {project && (
        <span className="shrink-0 rounded-xs bg-surface-container px-space-xs py-space-2xs font-mono text-label-mono-sm">
          {project.crs}
        </span>
      )}
    </div>
  )
}
