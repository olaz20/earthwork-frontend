import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { EmptyState } from '@/components/feedback'
import { PATHS } from '@/config/paths'

export default function NotFoundPage() {
  return (
    <EmptyState
      icon="search_off"
      title="Page not found"
      message="The page you are looking for does not exist."
      action={
        <Button as={Link} to={PATHS.dashboard} variant="primary">
          Back to dashboard
        </Button>
      }
    />
  )
}
