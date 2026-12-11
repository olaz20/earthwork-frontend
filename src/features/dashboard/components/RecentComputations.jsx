import { Link } from 'react-router-dom'
import { Button, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { PATHS } from '@/config/paths'
import { ComputationCard } from '@/features/volume'

const VISIBLE = 3

export default function RecentComputations({ data, isLoading, error, onRetry, unitLabels }) {
  // The API does not document list ordering, so sort newest first here.
  const items = [...(data?.items ?? [])]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, VISIBLE)

  let body
  if (isLoading) {
    body = (
      <>
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </>
    )
  } else if (error) {
    body = <ErrorState title="Could not load computations" message={error.message} onRetry={onRetry} />
  } else if (items.length === 0) {
    body = (
      <EmptyState
        icon="calculate"
        title="No computations yet"
        message="Run your first volume computation to see it listed here."
        action={
          <Button as={Link} to={PATHS.volume} variant="primary">
            Run volume computation
          </Button>
        }
      />
    )
  } else {
    body = items.map((computation) => (
      <ComputationCard key={computation.id} computation={computation} unitLabels={unitLabels} />
    ))
  }

  return (
    <section className="flex flex-col gap-space-xs">
      <div className="flex items-center justify-between px-space-2xs">
        <h2 className="text-headline-md font-semibold text-primary">Recent Computations</h2>
        {data?.total > 0 && (
          <Link
            to={PATHS.volume}
            className="font-mono text-label-mono-sm font-medium text-secondary hover:underline"
          >
            View All ({data.total})
          </Link>
        )}
      </div>
      <div className="flex flex-col gap-space-xs">{body}</div>
    </section>
  )
}
