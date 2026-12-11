import { Card, Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDate, formatSigned } from '@/lib/formatters'
import { formatComputationCode } from '@/features/volume/utils'
import { formatReportCode, formatSize } from '../utils'

const FORMAT_STYLE = {
  pdf: { icon: 'picture_as_pdf', label: 'PDF', className: 'bg-error-container text-on-error-container' },
  xlsx: { icon: 'table_chart', label: 'XLSX', className: 'bg-tertiary-fixed text-on-tertiary-fixed' },
}

// `computation` may be undefined (e.g. the run was deleted after the report was made).
export default function ReportCard({ report, computation, unitLabels, onDownload, downloading }) {
  const style = FORMAT_STYLE[report.format] ?? {
    icon: 'description',
    label: String(report.format).toUpperCase(),
    className: 'bg-surface-container text-on-surface-variant',
  }
  const net = computation?.results?.net_volume
  const netTone = net > 0 ? 'text-on-tertiary-container' : net < 0 ? 'text-secondary' : 'text-on-surface'

  return (
    <Card className="flex flex-col gap-space-sm p-space-md">
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col">
          <div className="mb-space-2xs flex flex-wrap items-center gap-space-xs">
            <span className="rounded-xs bg-surface-container px-space-xs py-space-2xs font-mono text-label-mono-sm font-semibold text-secondary">
              {formatReportCode(report.id)}
            </span>
            {report.computation_id != null && (
              <span className="rounded-xs bg-surface-container-low px-space-xs py-space-2xs font-mono text-label-mono-sm text-on-surface-variant">
                {formatComputationCode(report.computation_id)}
              </span>
            )}
          </div>
          <h3 className="text-headline-md leading-snug font-semibold text-on-surface">{report.title}</h3>
          <span className="mt-space-2xs truncate font-mono text-label-mono-sm text-on-surface-variant">
            {report.filename} • {formatSize(report.size_bytes)}
          </span>
        </div>
        <span
          className={cn(
            'flex shrink-0 items-center gap-space-2xs rounded-xs px-space-xs py-space-2xs font-mono text-label-mono-sm font-bold',
            style.className,
          )}
        >
          <Icon name={style.icon} size={14} />
          {style.label}
        </span>
      </div>

      <div className="flex items-center justify-between gap-space-xs rounded-sm bg-surface-container-low px-space-sm py-space-xs">
        <div className="flex items-center gap-space-xs text-on-surface-variant">
          <Icon name="calendar_today" size={16} />
          <span className="font-mono text-label-mono-sm">{formatDate(report.created_at)}</span>
        </div>
        <div className="flex items-center gap-space-xs">
          <span className={cn('font-mono text-label-mono-sm font-semibold', netTone)}>
            {net == null ? '—' : `${formatSigned(net, { decimals: 0 })} ${unitLabels.volume}`}
          </span>
          <button
            type="button"
            disabled={downloading}
            onClick={() => onDownload(report)}
            aria-label={`Download ${report.filename}`}
            className="flex items-center gap-space-2xs rounded-xs bg-primary px-space-sm py-space-2xs text-label-ui tracking-wider text-on-primary uppercase transition-colors hover:bg-primary-container disabled:opacity-60"
          >
            <Icon
              name={downloading ? 'progress_activity' : 'download'}
              size={14}
              className={downloading ? 'animate-spin' : undefined}
            />
            <span>{style.label}</span>
          </button>
        </div>
      </div>
    </Card>
  )
}