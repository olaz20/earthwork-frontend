import { ACTIVE_STATUSES } from './constants'

// Boundary helpers live in the boundaries feature; re-exported so existing imports keep working.
export { formatBoundaryCode, sortBoundaries } from '@/features/boundaries/utils'

// The API has no run code, so this is derived from the numeric id.
export const formatComputationCode = (id) => `CMP-${String(id).padStart(3, '0')}`

export const isActiveStatus = (status) => ACTIVE_STATUSES.includes(status)

// The API does not document list ordering, so always sort here (newest first).
export function sortComputations(list) {
  return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id)
}

// The chosen completed run, or the newest completed one.
export function pickFeatured(sortedComputations, selectedId) {
  const completed = sortedComputations.filter((c) => c.status === 'completed')
  return completed.find((c) => c.id === selectedId) ?? completed[0] ?? null
}

export function methodLabel(method, parameters, lengthUnit) {
  if (method === 'tin') return 'TIN Method'
  if (method === 'grid') {
    const cell = parameters?.cell_size
    return cell ? `Grid Method (${cell}${lengthUnit} cell)` : 'Grid Method'
  }
  return method ?? 'Unknown method'
}