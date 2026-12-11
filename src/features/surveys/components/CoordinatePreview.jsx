import { useState } from 'react'
import { Card, Icon, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { getUnitLabels } from '@/constants/units'
import { getErrorMessage } from '@/lib/apiClient'
import { formatNumber } from '@/lib/formatters'
import { POINTS_PAGE_SIZE } from '../constants'
import { useSurveyPoints } from '../hooks/useSurveys'
import { formatSurveyCode } from '../utils'

const fmt3 = (value) => Number(value).toFixed(3)

// Mount with key={survey.id} so the page resets when another survey is chosen.
export default function CoordinatePreview({ projectId, survey, project }) {
  const [page, setPage] = useState(0)
  const offset = page * POINTS_PAGE_SIZE
  const { data, isLoading, error, refetch } = useSurveyPoints(projectId, survey?.id, {
    limit: POINTS_PAGE_SIZE,
    offset,
  })

  const unit = getUnitLabels(project?.unit).length
  const total = data?.total ?? survey?.point_count ?? 0
  const shown = data?.items?.length ?? 0
  const from = shown === 0 ? 0 : offset + 1
  const to = offset + shown

  let body
  if (!survey) {
    body = (
      <EmptyState
        icon="polyline"
        title="No survey selected"
        message="Upload a survey, then press View to inspect its points."
        className="shadow-none"
      />
    )
  } else if (isLoading) {
    body = <Skeleton className="h-40" />
  } else if (error) {
    body = (
      <ErrorState title="Could not load points" message={getErrorMessage(error)} onRetry={refetch} />
    )
  } else if (shown === 0) {
    body = (
      <EmptyState icon="table_rows" title="No points" message="This survey has no stored points." className="shadow-none" />
    )
  } else {
    body = (
      <>
        <div className="overflow-x-auto rounded-sm bg-surface-container-low shadow-sm">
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
                <th className="px-space-sm py-space-xs text-right text-label-ui font-semibold tracking-wider uppercase">
                  Z (Elevation)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-primary">
              {data.items.map((point, i) => (
                <tr key={offset + i} className="transition-colors hover:bg-surface-container-lowest">
                  <td className="px-space-sm py-space-xs font-mono text-label-mono-sm font-semibold text-secondary">
                    {offset + i + 1}
                  </td>
                  <td className="px-space-sm py-space-xs text-right font-mono text-label-mono-sm">
                    {fmt3(point.x)}
                  </td>
                  <td className="px-space-sm py-space-xs text-right font-mono text-label-mono-sm">
                    {fmt3(point.y)}
                  </td>
                  <td className="px-space-sm py-space-xs text-right font-mono text-label-mono-sm font-bold">
                    {fmt3(point.z)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between pt-space-2xs text-on-surface-variant">
          <span className="font-mono text-label-mono-sm">
            Showing {formatNumber(from, { decimals: 0 })}-{formatNumber(to, { decimals: 0 })} of{' '}
            {formatNumber(total, { decimals: 0 })}
          </span>
          <div className="flex items-center gap-space-xs">
            <button
              type="button"
              aria-label="Previous points"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="flex h-6 w-6 items-center justify-center rounded-xs bg-surface-container-high text-primary hover:bg-surface-dim disabled:opacity-40"
            >
              <Icon name="chevron_left" size={14} />
            </button>
            <button
              type="button"
              aria-label="Next points"
              disabled={offset + POINTS_PAGE_SIZE >= total}
              onClick={() => setPage((p) => p + 1)}
              className="flex h-6 w-6 items-center justify-center rounded-xs bg-surface-container-high text-primary hover:bg-surface-dim disabled:opacity-40"
            >
              <Icon name="chevron_right" size={14} />
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <Card id="coordinate-preview" className="flex scroll-mt-24 flex-col gap-space-sm p-space-md">
      <div className="flex items-center justify-between gap-space-xs">
        <div className="flex items-center gap-space-xs">
          <div className="h-2.5 w-2.5 rounded-full bg-secondary" />
          <h3 className="text-headline-md font-semibold text-primary">Coordinate Stream Preview</h3>
        </div>
        {survey && (
          <span className="rounded-xs bg-surface-container px-space-xs py-space-2xs font-mono text-label-mono-sm text-primary">
            {formatSurveyCode(survey.id)}
          </span>
        )}
      </div>
      {survey && (
        <p className="text-body-sm text-on-surface-variant">
          Points as stored by the server. Coordinates in {project?.crs ?? 'the project CRS'}, lengths
          in {unit}.
        </p>
      )}
      {body}
    </Card>
  )
}