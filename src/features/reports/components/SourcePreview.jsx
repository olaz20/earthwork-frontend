import { Card, Icon } from '@/components/ui'
import { formatComputationCode, methodLabel } from '@/features/volume/utils'
import { formatSigned } from '@/lib/formatters'

function Tile({ label, value, className, valueClass }) {
  return (
    <div className={`flex flex-col items-center rounded-xs p-space-xs ${className}`}>
      <span className="text-label-ui text-on-surface-variant">{label}</span>
      <span className={`font-mono text-label-mono-sm font-bold ${valueClass}`}>{value}</span>
    </div>
  )
}

export default function SourcePreview({ computation, project, unitLabels }) {
  if (!computation) return null
  const { results } = computation
  const cut = Math.abs(results?.cut_volume ?? 0)
  const unit = unitLabels.volume

  return (
    <section className="flex flex-col gap-space-xs">
      <div className="flex items-center justify-between px-space-xs">
        <div className="flex items-center gap-space-xs">
          <Icon name="visibility" size={18} className="text-secondary" />
          <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
            Source Data Preview
          </span>
        </div>
        <span className="font-mono text-label-mono-sm text-on-surface-variant">Latest completed run</span>
      </div>

      <Card className="flex flex-col gap-space-sm p-space-md shadow-md">
        <div className="flex items-center justify-between gap-space-xs rounded-sm bg-primary-container p-space-sm text-on-primary">
          <div className="flex min-w-0 items-center gap-space-xs">
            <Icon name="engineering" size={20} className="shrink-0 text-secondary-container" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-headline-md font-semibold">{project?.name ?? 'Project'}</span>
              <span className="font-mono text-label-mono-sm text-on-primary-container">
                {project?.crs ?? 'No CRS'}
              </span>
            </div>
          </div>
          <span className="shrink-0 rounded-xs bg-primary px-space-xs py-space-2xs font-mono text-label-mono-sm text-primary-fixed">
            {formatComputationCode(computation.id)}
          </span>
        </div>

        <div className="flex flex-col gap-space-xs rounded-sm bg-surface-container-low p-space-sm">
          <div className="flex items-center justify-between font-mono text-label-mono-sm text-on-surface-variant">
            <span>METHOD:</span>
            <span className="font-semibold text-primary">
              {methodLabel(computation.method, computation.parameters, unitLabels.length)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-space-xs pt-space-xs">
            <Tile
              label="CUT"
              value={`${formatSigned(-cut, { decimals: 0 })} ${unit}`}
              className="bg-surface-container-lowest"
              valueClass="text-error"
            />
            <Tile
              label="FILL"
              value={`${formatSigned(results?.fill_volume, { decimals: 0 })} ${unit}`}
              className="bg-surface-container-lowest"
              valueClass="text-on-tertiary-container"
            />
            <Tile
              label="NET"
              value={`${formatSigned(results?.net_volume, { decimals: 0 })} ${unit}`}
              className="bg-secondary-fixed"
              valueClass="text-secondary"
            />
          </div>
        </div>
      </Card>
    </section>
  )
}