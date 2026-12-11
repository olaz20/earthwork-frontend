import { Badge, Icon } from '@/components/ui'

const CONFIG = {
  completed: { variant: 'success', label: 'Completed' },
  pending: { variant: 'processing', label: 'Pending', spinner: true },
  running: { variant: 'processing', label: 'Running', spinner: true },
  failed: { variant: 'danger', label: 'Failed' },
}

export default function ComputationStatusBadge({ status }) {
  const config = CONFIG[status] ?? { variant: 'muted', label: status ?? 'Unknown' }
  return (
    <Badge variant={config.variant}>
      {config.spinner && <Icon name="progress_activity" size={12} className="animate-spin" />}
      {config.label}
    </Badge>
  )
}
