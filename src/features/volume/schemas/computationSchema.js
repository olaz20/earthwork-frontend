// Form values are kept as strings so half-typed numbers are fine; they are parsed on submit.
export const PARAM_DEFAULTS = {
  cell_size: '', // grid only; empty = auto
  interpolation: 'linear',
  extrapolation: 'idw',
  max_extrapolation_distance: '', // empty = no limit
  idw_power: '2',
  idw_neighbors: '12',
  boundary_spacing: '', // empty = auto
  dz_tolerance: '0',
  cut_scope: 'site',
  max_cells: '4000000', // grid only
}

// Limits from the backend ComputationParameters schema.
const RULES = {
  cell_size: { optional: true, gt: 0, gridOnly: true },
  max_extrapolation_distance: { optional: true, gt: 0 },
  idw_power: { gt: 0, max: 10 },
  idw_neighbors: { min: 1, max: 64, integer: true },
  boundary_spacing: { optional: true, gt: 0 },
  dz_tolerance: { min: 0 },
  max_cells: { min: 1000, max: 50000000, integer: true, gridOnly: true },
}

// Error keys look like `parameters.cell_size`, the same shape the API's 422 errors map to.
export function validateParameters(values, method) {
  const errors = {}
  Object.entries(RULES).forEach(([key, rule]) => {
    if (rule.gridOnly && method !== 'grid') return
    const raw = String(values[key] ?? '').trim()
    if (raw === '') {
      if (!rule.optional) errors[`parameters.${key}`] = 'Enter a value.'
      return
    }
    const n = Number(raw)
    let message = null
    if (!Number.isFinite(n)) message = 'Enter a number.'
    else if (rule.integer && !Number.isInteger(n)) message = 'Use a whole number.'
    else if (rule.gt !== undefined && n <= rule.gt) message = `Must be greater than ${rule.gt}.`
    else if (rule.min !== undefined && n < rule.min) message = `Minimum is ${rule.min}.`
    else if (rule.max !== undefined && n > rule.max) message = `Maximum is ${rule.max}.`
    if (message) errors[`parameters.${key}`] = message
  })
  return errors
}

export function buildPayload({ method, initialId, progressId, siteId, fillId, params }) {
  const parameters = {
    interpolation: params.interpolation,
    extrapolation: params.extrapolation,
    cut_scope: params.cut_scope,
    idw_power: Number(params.idw_power),
    idw_neighbors: Number(params.idw_neighbors),
    dz_tolerance: Number(params.dz_tolerance),
  }
  const optional = (key) => {
    const raw = String(params[key] ?? '').trim()
    if (raw !== '') parameters[key] = Number(raw)
  }
  optional('max_extrapolation_distance')
  optional('boundary_spacing')
  if (method === 'grid') {
    optional('cell_size')
    optional('max_cells')
  }

  const payload = {
    initial_survey_id: initialId,
    progress_survey_id: progressId,
    site_boundary_id: siteId,
    method,
    parameters,
  }
  // Omitted fill boundary = the backend picks the latest one linked to the progress survey, if any.
  if (fillId != null) payload.fill_boundary_id = fillId
  return payload
}