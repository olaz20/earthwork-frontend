// Backend LengthUnit enum: metre | foot | us_survey_foot.
// Areas are unit² and volumes unit³, so "cubic yards" has no backend equivalent.
const UNIT_LABELS = {
  metre: { label: 'Metric', short: 'Metre', length: 'm', area: 'm²', volume: 'm³' },
  foot: { label: 'Imperial', short: 'Foot', length: 'ft', area: 'ft²', volume: 'ft³' },
  us_survey_foot: {
    label: 'US Survey',
    short: 'US survey ft',
    length: 'ftUS',
    area: 'ftUS²',
    volume: 'ftUS³',
  },
}

export const DEFAULT_UNIT = 'metre'

export const UNIT_OPTIONS = Object.entries(UNIT_LABELS).map(([value, l]) => ({
  value,
  label: l.short,
  sub: l.volume,
}))

export function getUnitLabels(unit) {
  if (UNIT_LABELS[unit]) return UNIT_LABELS[unit]
  const u = unit || 'unit'
  return { label: u, short: u, length: u, area: `${u}²`, volume: `${u}³` }
}