import { SURVEY_KIND } from '../constants'

const VALID_KINDS = Object.values(SURVEY_KIND)

// Keys match the backend field names so server and client errors share one place.
export function validateUploadForm({ kind, surveyedOn, file }) {
  const errors = {}
  if (!VALID_KINDS.includes(kind)) errors.kind = 'Choose a survey type.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(surveyedOn ?? '')) errors.surveyed_on = 'Pick the acquisition date.'
  if (!file) errors.file = 'Choose a CSV survey file.'
  return errors
}