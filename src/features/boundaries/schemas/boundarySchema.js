import { BOUNDARY_KIND } from './../constants'

// Parses pasted vertices: one "x, y" per line (comma, semicolon, space or tab separated).
// A header line on the first row (e.g. "x,y" or "easting northing") is skipped.
// A repeated closing vertex is dropped, because the JSON endpoint wants the first point only once.
export function parsePastedPoints(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  const points = []

  for (let i = 0; i < lines.length; i += 1) {
    const parts = lines[i].split(/[\s,;]+/).filter(Boolean)
    const numbers = parts.map(Number)
    const numeric = parts.length === 2 && numbers.every(Number.isFinite)

    if (numeric) {
      points.push({ x: numbers[0], y: numbers[1] })
    } else if (i === 0 && parts.length === 2) {
      continue // header row
    } else {
      return { points: [], error: `Line ${i + 1}: expected two numbers, like 500000, 4000000.`, closingRemoved: false }
    }
  }

  let closingRemoved = false
  if (points.length > 3) {
    const first = points[0]
    const last = points[points.length - 1]
    if (first.x === last.x && first.y === last.y) {
      points.pop()
      closingRemoved = true
    }
  }
  return { points, error: null, closingRemoved }
}

// Keys match the backend field names so server and client errors share one place.
export function validateBoundaryForm({ kind, recordedOn, mode, file, parsed }) {
  const errors = {}
  if (!Object.values(BOUNDARY_KIND).includes(kind)) errors.kind = 'Choose a boundary type.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(recordedOn ?? '')) errors.recorded_on = 'Pick the recording date.'

  if (mode === 'file') {
    if (!file) errors.file = 'Choose a CSV or TXT file of vertices.'
  } else if (parsed.error) {
    errors.points = parsed.error
  } else if (parsed.points.length < 3) {
    errors.points = 'A boundary needs at least 3 vertices.'
  }
  return errors
}