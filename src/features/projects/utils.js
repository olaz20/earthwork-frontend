// The API has no project code, so this is derived from the numeric id.
export function formatProjectCode(id) {
  return `PRJ-${String(id).padStart(4, '0')}`
}