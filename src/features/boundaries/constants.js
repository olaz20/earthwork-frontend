// Backend BoundaryType enum
export const BOUNDARY_KIND = {
  SITE: 'site_boundary',
  FILL: 'filled_boundary',
}

export const BOUNDARY_KIND_LABEL = {
  site_boundary: 'Site Boundary',
  filled_boundary: 'Fill Boundary',
}

export const BOUNDARY_KIND_OPTIONS = [
  { value: BOUNDARY_KIND.SITE, label: 'Site', sub: 'Work area' },
  { value: BOUNDARY_KIND.FILL, label: 'Fill', sub: 'Fill polygon' },
]

export const INPUT_MODE_OPTIONS = [
  { value: 'file', label: 'Upload file', sub: 'CSV / TXT' },
  { value: 'paste', label: 'Paste', sub: 'x, y per line' },
]

export const VERTEX_PAGE_SIZE = 10