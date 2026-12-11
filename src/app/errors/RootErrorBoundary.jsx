import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui'
import { EmptyState } from '@/components/feedback'
import { PATHS } from '@/config/paths'

export default function RootErrorBoundary() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : (error?.message ?? 'Unexpected error')

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-margin">
      <EmptyState
        icon="error"
        title="The app hit an unexpected error"
        message={message}
        action={
          <Button as={Link} to={PATHS.dashboard} variant="primary">
            Back to dashboard
          </Button>
        }
        className="w-full"
      />
    </div>
  )
}
