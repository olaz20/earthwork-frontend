// Backend SurfaceType enum
export const SURVEY_KIND = {
  INITIAL: 'initial_topo',
  PROGRESS: 'filled_topo',
}

export const SURVEY_KIND_LABEL = {
  initial_topo: 'Initial Topo Baseline',
  filled_topo: 'Progress Topo',
}

export const SURVEY_KIND_OPTIONS = [
  { value: SURVEY_KIND.INITIAL, label: 'Initial Topo' },
  { value: SURVEY_KIND.PROGRESS, label: 'Progress Topo' },
]

export const POINTS_PAGE_SIZE = 10