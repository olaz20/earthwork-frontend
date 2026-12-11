// The API has no boundary code, so this is derived from the numeric id.
export const formatBoundaryCode = (id) => `BND-${String(id).padStart(3, '0')}`

// Newest recording date first (the API does not document list ordering).
export function sortBoundaries(list) {
  return [...list].sort((a, b) => b.recorded_on.localeCompare(a.recorded_on) || b.id - a.id)
}