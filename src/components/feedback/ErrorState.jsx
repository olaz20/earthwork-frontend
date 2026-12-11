import { Button, Card, Icon } from '@/components/ui'
import { cn } from '@/lib/cn'

export default function ErrorState({ title = 'Something went wrong', message, onRetry, className }) {
  return (
    <Card
      role="alert"
      className={cn('flex items-start gap-space-sm border border-error-container p-space-md', className)}
    >
      <Icon name="error" size={20} className="mt-space-2xs shrink-0 text-error" />
      <div className="flex min-w-0 flex-1 flex-col gap-space-xs">
        <p className="text-body-md font-semibold text-on-surface">{title}</p>
        {message && <p className="text-body-sm text-on-surface-variant">{message}</p>}
        {onRetry && (
          <div>
            <Button onClick={onRetry}>Try again</Button>
          </div>
        )}
      </div>
    </Card>
  )
}
