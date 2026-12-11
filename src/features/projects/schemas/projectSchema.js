import { UNIT_OPTIONS } from '@/constants/units'

// Limits come from the backend ProjectCreate schema.
export const NAME_MAX = 100
export const DESCRIPTION_MAX = 2000
const CRS_PATTERN = /^EPSG:\d{4,6}$/
const VALID_UNITS = UNIT_OPTIONS.map((o) => o.value)

// Accepts "epsg:32631" or just "32631" and returns "EPSG:32631".
export function normalizeCrs(value) {
  const v = (value ?? '').trim().toUpperCase()
  return /^\d{4,6}$/.test(v) ? `EPSG:${v}` : v
}

export function validateProjectForm(values) {
  const errors = {}
  const name = values.name.trim()

  if (!name) errors.name = 'Project name is required.'
  else if (name.length > NAME_MAX) errors.name = `Use ${NAME_MAX} characters or fewer.`

  if (values.description.trim().length > DESCRIPTION_MAX) {
    errors.description = `Use ${DESCRIPTION_MAX} characters or fewer.`
  }
  if (!CRS_PATTERN.test(normalizeCrs(values.crs))) {
    errors.crs = 'Use the format EPSG:32618 (4 to 6 digits).'
  }
  if (!VALID_UNITS.includes(values.unit)) errors.unit = 'Choose a measurement unit.'

  return errors
}

export function toCreatePayload(values) {
  const payload = {
    name: values.name.trim(),
    crs: normalizeCrs(values.crs),
    unit: values.unit,
  }
  const description = values.description.trim()
  if (description) payload.description = description
  return payload
}

// PATCH only sends what changed. Clearing the description sends '' (a valid string for the API).
export function toUpdatePayload(values, project) {
  const payload = {}
  const name = values.name.trim()
  const description = values.description.trim()
  const crs = normalizeCrs(values.crs)

  if (name !== project.name) payload.name = name
  if (description !== (project.description ?? '')) payload.description = description
  if (crs !== (project.crs ?? '')) payload.crs = crs
  if (values.unit !== project.unit) payload.unit = values.unit
  return payload
}