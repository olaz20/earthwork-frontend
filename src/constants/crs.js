// Options copied from the design, plus the API's own example (EPSG:32631).
// The backend accepts any code matching EPSG:#### to EPSG:######, so the form also offers a custom code.
export const CRS_OPTIONS = [
  { code: 'EPSG:32618', name: 'WGS 84 / UTM zone 18N', short: 'WGS 84 / UTM 18N', zone: 'Zone 18N' },
  { code: 'EPSG:3857', name: 'WGS 84 / Pseudo-Mercator', short: 'Web Mercator' },
  { code: 'EPSG:2227', name: 'NAD83 / California zone 3 (ftUS)', short: 'NAD83 CA III' },
  { code: 'EPSG:6498', name: 'NAD83(2011) / Texas Central', short: 'NAD83 TX Central' },
  { code: 'EPSG:32631', name: 'WGS 84 / UTM zone 31N', short: 'WGS 84 / UTM 31N', zone: 'Zone 31N' },
]

export const DEFAULT_CRS = 'EPSG:32618'
export const CUSTOM_CRS = '__custom__'

export function getCrsOption(code) {
  return CRS_OPTIONS.find((option) => option.code === code) ?? null
}

export function getCrsLabel(code) {
  if (!code) return 'No CRS'
  const option = getCrsOption(code)
  return option ? `${code} (${option.short})` : code
}