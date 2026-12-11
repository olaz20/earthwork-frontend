import { Link } from 'react-router-dom'
import { Card, Icon } from '@/components/ui'
import { PATHS } from '@/config/paths'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber, formatSigned } from '@/lib/formatters'
import ComputationStatusBadge from './ComputationStatusBadge'

function methodLabel(method, parameters, unitLabels) {
  if (method === 'tin') return 'TIN Method'
  if (method === 'grid') {
    const cell = parameters?.cell_size
    return cell ? `Grid Method (${cell}${unitLabels.length} cell)` : 'Grid Method'
  }
  return method ?? 'Unknown method'
}

export default function ComputationCard({ computation, unitLabels }) {
  const { id, status, method, parameters, results, error, created_at, completed_at } = computation
  const completed = status === 'completed'
  const failed = status === 'failed'
  const net = results?.net_volume

  const netTone = net > 0 ? 'text-on-tertiary-container' : net < 0 ? 'text-error' : 'text-primary'

  let detail = 'Processing…'
  if (completed) {
    detail = `Fill ${formatNumber(results?.fill_volume, { decimals: 0 })} · Cut ${formatNumber(
      Math.abs(results?.cut_volume ?? 0),
      { decimals: 0 },
    )} ${unitLabels.volume}`
  } else if (failed) {
    detail = error || 'Computation failed'
  }

  return (
    <Card
      as={Link}
      to={PATHS.volume}
      className="flex flex-col gap-space-xs p-space-md transition-colors hover:bg-surface-container-low"
    >
      <div className="flex items-start justify-between gap-space-xs">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-space-xs">
            <span className="truncate font-mono text-label-mono-md font-semibold text-primary">
              CMP-{String(id).padStart(3, '0')}
            </span>
            <ComputationStatusBadge status={status} />
          </div>
          <span className="mt-space-2xs text-body-md text-on-surface-variant">
            {methodLabel(method, parameters, unitLabels)}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span className={cn('font-mono text-label-mono-md font-semibold', netTone)}>
            {completed ? `${formatSigned(net, { decimals: 0 })} ${unitLabels.volume}` : '—'}
          </span>
          <span className="font-mono text-label-mono-sm text-on-surface-variant">
            {formatDate(completed_at ?? created_at)}
          </span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-space-xs pt-space-2xs font-mono text-label-mono-sm text-on-surface-variant">
        <span className={cn('min-w-0 truncate', failed && 'text-error')}>{detail}</span>
        <Icon name="chevron_right" size={18} className="shrink-0 text-outline" />
      </div>
    </Card>
  )
}
