// The API has no survey code, so this is derived from the numeric id.
export function formatSurveyCode(id) {
  return `SRV-${String(id).padStart(3, '0')}`
}

// Newest survey date first (the API lists oldest first).
export function sortSurveys(list) {
  return [...list].sort((a, b) => b.surveyed_on.localeCompare(a.surveyed_on) || b.id - a.id)
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

// Local date as YYYY-MM-DD (the en-CA locale formats dates this way)
export function todayISO() {
  return new Date().toLocaleDateString('en-CA')
}