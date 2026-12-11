import { Card, Icon } from '@/components/ui'
import { cn } from '@/lib/cn'

export default function EmptyState({ icon = 'inbox', title, message, action, className }) {
  return (
    <Card
      className={cn('flex flex-col items-center gap-space-sm p-space-xl text-center', className)}
    >
      <Icon name={icon} size={28} className="text-outline" />
      <div className="flex flex-col gap-space-2xs">
        <p className="text-body-md font-semibold text-on-surface">{title}</p>
        {message && <p className="text-body-sm text-on-surface-variant">{message}</p>}
      </div>
      {action}
    </Card>
  )
}
