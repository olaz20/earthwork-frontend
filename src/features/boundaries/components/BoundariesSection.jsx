import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Icon, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { getErrorMessage } from '@/lib/apiClient'
import { useBoundaries } from '../hooks/useBoundaries'
import { sortBoundaries } from '../utils'
import AddBoundarySheet from './AddBoundarySheet'
import BoundaryCard from './BoundaryCard'
import BoundaryDetailSheet from './BoundaryDetailSheet'
import DeleteBoundaryDialog from './DeleteBoundaryDialog'

export default function BoundariesSection({ projectId, project }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isLoading, error, refetch } = useBoundaries(projectId, { limit: 200 })
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  // The add sheet is driven by the URL (?boundary=1) so the dashboard's "Create Limit" can open it.
  const addOpen = searchParams.get('boundary') === '1'
  const openAdd = () => setSearchParams({ boundary: '1' })
  const closeAdd = () => setSearchParams({})

  const boundaries = useMemo(() => sortBoundaries(data?.items ?? []), [data])

  let body
  if (isLoading) {
    body = (
      <>
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </>
    )
  } else if (error) {
    body = <ErrorState title="Could not load boundaries" message={getErrorMessage(error)} onRetry={refetch} />
  } else if (boundaries.length === 0) {
    body = (
      <EmptyState
        icon="crop_free"
        title="No boundaries yet"
        message="A site boundary is needed to run a volume computation."
        action={
          <Button variant="primary" onClick={openAdd}>
            Add boundary
          </Button>
        }
      />
    )
  } else {
    body = boundaries.map((boundary) => (
      <BoundaryCard key={boundary.id} boundary={boundary} onView={setViewing} onDelete={setDeleting} />
    ))
  }

  return (
    <section id="boundaries" className="flex scroll-mt-24 flex-col gap-space-sm">
      <div className="flex items-center justify-between gap-space-xs px-space-xs">
        <div className="flex items-center gap-space-xs">
          <span className="text-label-ui tracking-wider text-on-surface-variant uppercase">
            Site &amp; Fill Boundaries
          </span>
          {!isLoading && !error && (
            <span className="rounded-xl bg-surface-container px-space-xs py-space-2xs font-mono text-label-mono-sm font-semibold text-secondary">
              {boundaries.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="flex h-8 items-center gap-space-2xs rounded-sm bg-secondary-container px-space-sm text-label-ui font-semibold text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95"
        >
          <Icon name="add" size={16} />
          <span>Add Boundary</span>
        </button>
      </div>

      {body}

      <AddBoundarySheet open={addOpen} projectId={projectId} onClose={closeAdd} />
      <BoundaryDetailSheet
        projectId={projectId}
        project={project}
        boundary={viewing}
        onClose={() => setViewing(null)}
      />
      <DeleteBoundaryDialog projectId={projectId} boundary={deleting} onClose={() => setDeleting(null)} />
    </section>
  )
}