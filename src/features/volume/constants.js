export const COMPUTATION_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
}

// While any computation is in one of these states the backend is still working: keep polling.
export const ACTIVE_STATUSES = [COMPUTATION_STATUS.PENDING, COMPUTATION_STATUS.RUNNING]

export const COMPUTATION_METHOD = { GRID: 'grid', TIN: 'tin' }

export const METHOD_OPTIONS = [
  { value: 'grid', label: 'Grid Cells', sub: 'Regular cell prisms' },
  { value: 'tin', label: 'TIN', sub: 'Triangulated surface' },
]

// Enums from the backend ComputationParameters schema
export const INTERPOLATION_OPTIONS = [
  { value: 'linear', label: 'Linear' },
  { value: 'idw', label: 'IDW' },
  { value: 'nearest', label: 'Nearest' },
]

export const EXTRAPOLATION_OPTIONS = [
  { value: 'idw', label: 'IDW' },
  { value: 'nearest', label: 'Nearest' },
  { value: 'none', label: 'None (fail if not covered)' },
]

export const CUT_SCOPE_OPTIONS = [
  { value: 'site', label: 'Whole site' },
  { value: 'fill_boundary', label: 'Inside fill boundary only' },
]

export const AUDIT_PAGE_SIZE = 5