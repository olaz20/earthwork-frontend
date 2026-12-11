import { Link, Outlet } from 'react-router-dom'
import { Button, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { PATHS } from '@/config/paths'
import { useActiveProject } from '@/features/projects'
import { getErrorMessage } from '@/lib/apiClient'

// Wraps every screen that needs a selected project. Pages below it can assume `projectId` exists.
export default function ProjectLayout() {
  const { projects, projectId, isLoading, isError, error, refetch } = useActiveProject()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-space-md">
        <Skeleton className="h-28" />
        <Skeleton className="h-32" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load projects"
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    )
  }

  if (projects.length === 0 || projectId == null) {
    return (
      <EmptyState
        icon="folder_off"
        title="No projects yet"
        message="Create your first project to start importing surveys and computing volumes."
        action={
          <Button as={Link} to={PATHS.createProject} variant="primary">
            Create project
          </Button>
        }
      />
    )
  }

  return <Outlet />
}
