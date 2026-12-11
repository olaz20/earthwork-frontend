import { useMemo } from 'react'
import { Card, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { formatDateShort } from '@/lib/formatters'

// SVG coordinate space (matches the design's viewBox)
const W = 320
const H = 120
const TOP = 20
const BASE = 105
const X_START = 20
const X_END = 300
const MAX_POINTS = 6

function buildChart(rawPoints) {
  const points = [...rawPoints].sort((a, b) => a.date.localeCompare(b.date)).slice(-MAX_POINTS)
  const maxValue =
    Math.max(...points.map((p) => Math.max(p.fill_volume ?? 0, Math.abs(p.cut_volume ?? 0)))) || 1

  const xAt = (i) =>
    points.length === 1 ? W / 2 : X_START + (i * (X_END - X_START)) / (points.length - 1)
  const yAt = (value) => BASE - (Math.abs(value ?? 0) / maxValue) * (BASE - TOP)

  const fill = points.map((p, i) => ({ x: xAt(i), y: yAt(p.fill_volume) }))
  const cut = points.map((p, i) => ({ x: xAt(i), y: yAt(p.cut_volume) }))
  const line = (series) => series.map(({ x, y }) => `${x},${y}`).join(' ')
  const area = (series) =>
    `${series[0].x},${BASE} ${line(series)} ${series[series.length - 1].x},${BASE}`

  return { points, fill, cut, fillLine: line(fill), cutLine: line(cut), fillArea: area(fill), cutArea: area(cut) }
}

function Series({ id, className, line, areaPoints, nodes }) {
  return (
    <g className={className}>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${id})`} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {nodes.map(({ x, y }, i) => {
        const last = i === nodes.length - 1
        return (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={last ? 4.5 : 3.5}
            fill="currentColor"
            stroke={last ? '#ffffff' : 'none'}
            strokeWidth={last ? 1.5 : 0}
          />
        )
      })}
    </g>
  )
}

export default function MilestoneChart({ series, isLoading, error, onRetry }) {
  const chart = useMemo(() => {
    const points = series?.points ?? []
    return points.length ? buildChart(points) : null
  }, [series])

  let body
  if (isLoading) {
    body = <Skeleton className="h-44" />
  } else if (error) {
    body = <ErrorState title="Could not load progress" message={error.message} onRetry={onRetry} />
  } else if (!chart) {
    body = (
      <EmptyState
        icon="show_chart"
        title="No progress data yet"
        message="Points appear here once a progress survey has a completed computation."
        className="shadow-none"
      />
    )
  } else {
    body = (
      <div className="w-full pt-space-xs">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Fill and cut volume for each progress survey"
        >
          {[20, 55, 90].map((y) => (
            <line
              key={y}
              x1="0"
              x2={W}
              y1={y}
              y2={y}
              stroke="var(--color-surface-container-high)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          ))}
          <Series
            id="evmsCutGradient"
            className="text-error"
            line={chart.cutLine}
            areaPoints={chart.cutArea}
            nodes={chart.cut}
          />
          <Series
            id="evmsFillGradient"
            className="text-on-tertiary-container"
            line={chart.fillLine}
            areaPoints={chart.fillArea}
            nodes={chart.fill}
          />
        </svg>

        {/* Labels are positioned with the same x values as the SVG nodes */}
        <div className="relative mt-space-xs h-9 font-mono text-label-mono-sm text-on-surface-variant">
          {chart.points.map((p, i) => (
            <div
              key={p.survey_id ?? p.date}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${(chart.fill[i].x / W) * 100}%` }}
            >
              <span className="font-medium text-primary">T{i + 1}</span>
              <span className="opacity-75">{formatDateShort(p.date)}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <Card className="flex flex-col gap-space-sm p-space-md">
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex flex-col">
          <h2 className="text-headline-md font-semibold text-primary">Milestone Trajectory</h2>
          <span className="text-body-sm text-on-surface-variant">
            Fill vs. cut volume for each progress survey
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-space-xs font-mono text-label-mono-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-space-2xs">
            <span className="h-2.5 w-2.5 rounded-full bg-tertiary-container" /> Fill
          </span>
          <span className="inline-flex items-center gap-space-2xs">
            <span className="h-2.5 w-2.5 rounded-full bg-error" /> Cut
          </span>
        </div>
      </div>
      {body}
    </Card>
  )
}
