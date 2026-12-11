import { useMemo } from 'react'
import { cn } from '@/lib/cn'

const W = 300
const H = 160
const PAD = 12
const MAX_DRAWN = 600

// Fits the polygon into the box, keeps the aspect ratio, and draws north (larger y) upwards.
function buildOutline(points) {
  if (!points || points.length < 3) return null
  const step = Math.max(1, Math.ceil(points.length / MAX_DRAWN))
  const sampled = points.filter((_, index) => index % step === 0)

  const xs = sampled.map((p) => p.x)
  const ys = sampled.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const rangeX = maxX - minX || 1
  const rangeY = maxY - minY || 1

  const innerW = W - PAD * 2
  const innerH = H - PAD * 2
  const scale = Math.min(innerW / rangeX, innerH / rangeY)
  const offsetX = PAD + (innerW - rangeX * scale) / 2
  const offsetY = PAD + (innerH - rangeY * scale) / 2

  const projected = sampled.map((p) => ({
    x: offsetX + (p.x - minX) * scale,
    y: offsetY + (maxY - p.y) * scale,
  }))

  return {
    polygon: projected.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    dots: sampled.length <= 60 ? projected : [],
  }
}

export default function BoundaryOutline({ points, className }) {
  const shape = useMemo(() => buildOutline(points), [points])
  if (!shape) return null

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Boundary outline, north up"
      className={cn('h-auto w-full text-secondary', className)}
    >
      <polygon
        points={shape.polygon}
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {shape.dots.map((dot, index) => (
        <circle key={index} cx={dot.x} cy={dot.y} r="2.5" fill="currentColor" />
      ))}
    </svg>
  )
}