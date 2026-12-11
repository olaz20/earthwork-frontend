import { useState } from 'react'
import { BottomSheet, Icon, Skeleton } from '@/components/ui'
import { ErrorState } from '@/components/feedback'
import { getUnitLabels } from '@/constants/units'
import { formatSurveyCode } from '@/features/surveys'
import { getErrorMessage } from '@/lib/apiClient'
import { formatNumber } from '@/lib/formatters'
import { BOUNDARY_KIND_LABEL, VERTEX_PAGE_SIZE } from '../constants'
import { useBoundary } from '../hooks/useBoundaries'
import { formatBoundaryCode } from '../utils'
import BoundaryOutline from './BoundaryOutline'

function Stat({ label, value }) {
  return (
    <div className="flex min-w-0 flex-col rounded-sm bg-surface-container-low p-space-xs">
      <span className="truncate text-label-ui text-on-surface-variant">{label}</span>
      <span className="truncate font-mono text-label-mono-md font-semibold text-primary">{value}</span>
    </div>
  )
}

function DetailBody({ projectId, boundary, project }) {
  const unitLabels = getUnitLabels(project?.unit)
  const { data, isLoading, error, refetch } = useBoundary(projectId, boundary.id)
  const [page, setPage] = useState(0)

  if (isLoading) {
    return (
      <div className="flex flex-col gap-space-sm px-space-md py-space-md">
        <Skeleton className="h-40" />
        <Skeleton className="h-32" />
      </div>
    )
  }
  if (error) {
    return (
      <div className="px-space-md py-space-md">
        <ErrorState title="Could not load boundary" message={getErrorMessage(error)} onRetry={refetch} />
      </div>
    )
  }

  const points = data.points ?? []
  const offset = page * VERTEX_PAGE_SIZE
  const rows = points.slice(offset, offset + VERTEX_PAGE_SIZE)

  return (
    <div className="flex flex-col gap-space-md px-space-md py-space-xs pb-space-md">
      <div className="grid grid-cols-2 gap-space-xs">
        <Stat label="Area" value={`${formatNumber(data.area)} ${unitLabels.area}`} />
        <Stat label="Vertices" value={formatNumber(data.vertex_count, { decimals: 0 })} />
        <Stat label="Recorded" value={data.recorded_on} />
        <Stat
          label="Linked survey"
          value={data.survey_id != null ? formatSurveyCode(data.survey_id) : '—'}
        />
      </div>

      <div className="rounded-sm bg-surface-container-low p-space-sm">
        <BoundaryOutline points={points} />
        <p className="pt-space-xs text-center font-mono text-label-mono-sm text-on-surface-variant">
          North up, scaled to fit
        </p>
      </div>

      <div className="flex flex-col gap-space-xs">
        <div className="overflow-x-auto rounded-sm bg-surface-container-low">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-container-high text-on-surface-variant">
                <th className="px-space-sm py-space-xs text-label-ui font-semibold tracking-wider uppercase">#</th>
                <th className="px-space-sm py-space-xs text-right text-label-ui font-semibold tracking-wider uppercase">
                  X (Easting)
                </th>
                <th className="px-space-sm py-space-xs text-right text-label-ui font-semibold tracking-wider uppercase">
                  Y (Northing)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-primary">
              {rows.map((point) => (
                <tr key={point.seq}>
                  <td className="px-space-sm py-space-xs font-mono text-label-mono-sm font-semibold text-secondary">
                    {point.seq + 1}
                  </td>
                  <td className="px-space-sm py-space-xs text-right font-mono text-label-mono-sm">
                    {Number(point.x).toFixed(3)}
                  </td>
                  <td className="px-space-sm py-space-xs text-right font-mono text-label-mono-sm">
                    {Number(point.y).toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between text-on-surface-variant">
          <span className="font-mono text-label-mono-sm">
            Showing {points.length === 0 ? 0 : offset + 1}-{offset + rows.length} of{' '}
            {formatNumber(points.length, { decimals: 0 })}
          </span>
          <div className="flex items-center gap-space-xs">
            <button
              type="button"
              aria-label="Previous vertices"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="flex h-6 w-6 items-center justify-center rounded-xs bg-surface-container-high text-primary hover:bg-surface-dim disabled:opacity-40"
            >
              <Icon name="chevron_left" size={14} />
            </button>
            <button
              type="button"
              aria-label="Next vertices"
              disabled={offset + VERTEX_PAGE_SIZE >= points.length}
              onClick={() => setPage((p) => p + 1)}
              className="flex h-6 w-6 items-center justify-center rounded-xs bg-surface-container-high text-primary hover:bg-surface-dim disabled:opacity-40"
            >
              <Icon name="chevron_right" size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// `boundary` is the list item to show, or null when closed.
export default function BoundaryDetailSheet({ projectId, project, boundary, onClose }) {
  return (
    <BottomSheet
      open={boundary !== null}
      onClose={onClose}
      icon="crop_free"
      title={boundary ? formatBoundaryCode(boundary.id) : 'Boundary'}
      subtitle={boundary ? (BOUNDARY_KIND_LABEL[boundary.kind] ?? boundary.kind) : undefined}
    >
      {boundary && (
        <DetailBody key={boundary.id} projectId={projectId} boundary={boundary} project={project} />
      )}
    </BottomSheet>
  )
}