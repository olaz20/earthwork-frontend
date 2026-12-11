import { Card, Icon } from '@/components/ui'
import { formatDate } from '@/lib/formatters'

function Tile({ icon, label, value }) {
  return (
    <Card className="flex items-center gap-space-sm p-space-sm">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface-container text-primary">
        <Icon name={icon} size={20} />
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="font-mono text-label-mono-sm text-on-surface-variant uppercase">{label}</span>
        <span className="truncate font-mono text-label-mono-lg font-bold text-primary">{value}</span>
      </div>
    </Card>
  )
}

// `reports` must be sorted newest first.
export default function ReportsSummary({ reports, isLoading }) {
  return (
    <div className="grid grid-cols-2 gap-space-sm">
      <Tile icon="picture_as_pdf" label="Reports" value={isLoading ? '…' : `${reports.length} Total`} />
      <Tile
        icon="schedule"
        label="Latest"
        value={isLoading || reports.length === 0 ? '—' : formatDate(reports[0].created_at)}
      />
    </div>
  )
}