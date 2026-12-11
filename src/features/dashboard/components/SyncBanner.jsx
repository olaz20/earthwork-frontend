import { Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDate, formatTime } from '@/lib/formatters'

export default function SyncBanner({ baseDate, latestComputed, updatedAt, isRefreshing, onRefresh }) {
  let status = ''
  if (latestComputed === false) status = 'Latest survey not computed'
  else if (updatedAt) status = `Updated ${formatTime(updatedAt)}`

  return (
    <section className="flex items-center justify-between gap-space-sm rounded-sm bg-surface-container-low p-space-sm">
      <div className="flex min-w-0 items-center gap-space-xs">
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh dashboard data"
          className="flex shrink-0"
        >
          <Icon name="sync" size={20} className={cn('text-secondary', isRefreshing && 'animate-spin')} />
        </button>
        <span className="truncate text-body-sm text-on-surface">
          Base survey:{' '}
          <strong className="font-mono text-label-mono-sm font-semibold">
            {baseDate ? formatDate(baseDate) : '—'}
          </strong>
        </span>
      </div>
      <span
        className={cn(
          'shrink-0 font-mono text-label-mono-sm',
          latestComputed === false ? 'text-secondary' : 'text-on-surface-variant',
        )}
      >
        {status}
      </span>
    </section>
  )
}
