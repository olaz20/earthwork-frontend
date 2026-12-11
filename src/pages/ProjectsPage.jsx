import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Icon, Skeleton } from '@/components/ui'
import { controlClass } from '@/components/forms'
import { EmptyState, ErrorState } from '@/components/feedback'
import { PATHS } from '@/config/paths'
import {
  DeleteProjectDialog,
  ProjectCard,
  ProjectFormSheet,
  formatProjectCode,
  useActiveProject,
  useProjects,
} from '@/features/projects'
import { getErrorMessage } from '@/lib/apiClient'

export default function ProjectsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading, error, refetch } = useProjects()
  const { projectId, setProjectId } = useActiveProject()

  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  // "Create" is driven by the URL (?new=1) so the dashboard's "Create project" button can open it.
  const createOpen = searchParams.get('new') === '1'
  const openCreate = () => setSearchParams({ new: '1' })
  const closeForm = () => {
    if (editing) setEditing(null)
    if (createOpen) setSearchParams({})
  }

  const projects = useMemo(
    () => [...(data ?? [])].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [data],
  )

  const q = query.trim().toLowerCase()
  const filtered = useMemo(() => {
    if (!q) return projects
    return projects.filter((p) =>
      [p.name, p.crs, p.description, formatProjectCode(p.id)].some((v) => v?.toLowerCase().includes(q)),
    )
  }, [projects, q])

  const handleView = (project) => {
    setProjectId(project.id)
    navigate(PATHS.dashboard)
  }

  let body
  if (isLoading) {
    body = (
      <>
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </>
    )
  } else if (error) {
    body = <ErrorState title="Could not load projects" message={getErrorMessage(error)} onRetry={refetch} />
  } else if (projects.length === 0) {
    body = (
      <EmptyState
        icon="folder_off"
        title="No projects yet"
        message="Create a project to start importing surveys and computing volumes."
        action={
          <Button variant="primary" onClick={openCreate}>
            Create project
          </Button>
        }
      />
    )
  } else if (filtered.length === 0) {
    body = (
      <EmptyState icon="search_off" title="No matching projects" message="Try a different name or CRS." />
    )
  } else {
    body = filtered.map((project) => (
      <ProjectCard
        key={project.id}
        project={project}
        isActive={project.id === projectId}
        onView={handleView}
        onEdit={setEditing}
        onDelete={setDeleting}
      />
    ))
  }

  return (
    <div className="flex flex-col gap-space-md">
      <div className="flex w-full items-center gap-space-xs">
        <div className="relative flex-1">
          <Icon
            name="search"
            size={18}
            className="pointer-events-none absolute top-1/2 left-space-xs -translate-y-1/2 text-on-surface-variant"
          />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search projects or CRS..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={controlClass(
              false,
              'h-8 bg-surface-container-lowest pr-space-xs pl-8 text-body-sm placeholder:text-outline',
            )}
          />
        </div>
        <Button
          variant="primary"
          onClick={openCreate}
          className="shrink-0 gap-space-2xs px-space-sm text-label-ui tracking-wider uppercase shadow-sm"
        >
          <Icon name="add_circle" size={16} />
          New Project
        </Button>
      </div>

      <div className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between px-space-2xs">
          <div className="flex items-center gap-space-2xs">
            <h2 className="text-headline-md text-on-surface">Earthwork Projects</h2>
            {projects.length > 0 && (
              <span className="rounded-xs bg-surface-container-high px-space-xs py-0.5 font-mono text-[10px] font-semibold text-primary">
                {projects.length} Total
              </span>
            )}
          </div>
          {q && projects.length > 0 && (
            <span className="font-mono text-label-mono-sm text-on-surface-variant">
              Showing {filtered.length} of {projects.length}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-space-xs">{body}</div>
      </div>

      <ProjectFormSheet open={createOpen || editing !== null} project={editing} onClose={closeForm} />
      <DeleteProjectDialog project={deleting} onClose={() => setDeleting(null)} />
    </div>
  )
}