import { useState } from 'react'
import { Card, Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDateShort, formatSigned, formatTime } from '@/lib/formatters'
import { AUDIT_PAGE_SIZE } from '../constants'
import { formatComputationCode, methodLabel } from '../utils'
import ComputationStatusBadge from './ComputationStatusBadge'

const STEP = 10

// `computations` must already be sorted newest first.
export default function AuditLog({ computations, total, selectedId, onSelect, unitLabels }) {
  const [visible, setVisible] = useState(AUDIT_PAGE_SIZE)
  const shown = computations.slice(0, visible)
  const remaining = computations.length - shown.length

  return (
    <Card className="flex w-full flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-space-xs p-space-md">
        <div className="flex items-center gap-space-xs">
          <Icon name="history" size={20} className="text-primary" />
          <h3 className="text-headline-md font-semibold text-primary">Computation Audit Log</h3>
        </div>
        <span className="font-mono text-label-mono-sm text-on-surface-variant">
          {total ?? computations.length} Runs Recorded
        </span>
      </div>

      {computations.length === 0 ? (
        <p className="px-space-md pb-space-md text-body-sm text-on-surface-variant">
          No runs yet. Runs you start appear here with their status and result.
        </p>
      ) : (
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[340px] border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-low text-label-ui tracking-wider text-on-surface-variant uppercase">
                <th className="px-space-sm py-space-xs">Run ID</th>
                <th className="px-space-xs py-space-xs">Status</th>
                <th className="px-space-xs py-space-xs text-right">Net Vol</th>
                <th className="px-space-sm py-space-xs text-right">Date</th>
              </tr>
            </thead>
            <tbody className="text-body-md">
              {shown.map((run) => {
                const completed = run.status === 'completed'
                const net = run.results?.net_volume
                const selected = completed && run.id === selectedId
                return (
                  <tr
                    key={run.id}
                    className={cn(
                      'transition-colors hover:bg-surface-container-low',
                      selected ? 'bg-secondary-fixed/40' : 'bg-surface-container-lowest',
                    )}
                  >
                    <td
                      className={cn(
                        'px-space-sm py-space-sm',
                        selected && 'shadow-[inset_2px_0_0_var(--color-secondary-container)]',
                      )}
                    >
                      <div className="flex flex-col">
                        {completed ? (
                          <button
                            type="button"
                            onClick={() => onSelect(run)}
                            aria-label={`Show result for ${formatComputationCode(run.id)}`}
                            className="text-left font-mono text-label-mono-md font-semibold text-primary underline-offset-2 hover:underline"
                          >
                            {formatComputationCode(run.id)}
                          </button>
                        ) : (
                          <span className="font-mono text-label-mono-md font-semibold text-primary">
                            {formatComputationCode(run.id)}
                          </span>
                        )}
                        <span className="text-[10px] text-on-surface-variant">
                          {methodLabel(run.method, run.parameters, unitLabels.length)}
                        </span>
                      </div>
                    </td>
                    <td className="px-space-xs py-space-sm">
                      <ComputationStatusBadge status={run.status} />
                    </td>
                    <td
                      className={cn(
                        'px-space-xs py-space-sm text-right font-mono text-label-mono-md font-semibold',
                        !completed ? 'text-outline' : net < 0 ? 'text-error' : 'text-secondary',
                      )}
                    >
                      {completed ? `${formatSigned(net, { decimals: 0 })} ${unitLabels.volume}` : '--'}
                    </td>
                    <td className="px-space-sm py-space-sm text-right font-mono text-label-mono-sm text-on-surface-variant">
                      <div>{formatDateShort(run.created_at)}</div>
                      <div className="text-[10px] opacity-75">{formatTime(run.created_at)}</div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + STEP)}
          className="flex w-full items-center justify-center gap-space-xs bg-surface-container-low py-space-sm text-label-ui text-on-surface-variant transition-colors hover:text-primary"
        >
          <span>Show more ({remaining} older)</span>
          <Icon name="arrow_downward" size={14} />
        </button>
      )}
      {remaining <= 0 && computations.length > AUDIT_PAGE_SIZE && (
        <button
          type="button"
          onClick={() => setVisible(AUDIT_PAGE_SIZE)}
          className="flex w-full items-center justify-center gap-space-xs bg-surface-container-low py-space-sm text-label-ui text-on-surface-variant transition-colors hover:text-primary"
        >
          <span>Show fewer</span>
          <Icon name="arrow_upward" size={14} />
        </button>
      )}
    </Card>
  )
}