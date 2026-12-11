// The API has no report code, so this is derived from the numeric id.
export const formatReportCode = (id) => `RPT-${String(id).padStart(3, '0')}`

// The API does not document list ordering, so sort here (newest first).
export function sortReports(list) {
  return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id)
}

export function formatSize(bytes) {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}