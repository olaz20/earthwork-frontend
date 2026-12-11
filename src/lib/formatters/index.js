const withDecimals = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const noDecimals = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

function isMissing(value) {
  return value === null || value === undefined || Number.isNaN(Number(value))
}

export function formatNumber(value, { decimals = 2 } = {}) {
  if (isMissing(value)) return '—'
  return (decimals === 0 ? noDecimals : withDecimals).format(Number(value))
}

// +38,450.00 / -23,630.00 / 0.00
export function formatSigned(value, { decimals = 2 } = {}) {
  if (isMissing(value)) return '—'
  const n = Number(value)
  const body = formatNumber(Math.abs(n), { decimals })
  if (n > 0) return `+${body}`
  if (n < 0) return `-${body}`
  return body
}

// "2026-12-04" must not be shifted by the timezone, so build a local date for date-only strings.
function parseDate(value) {
  if (!value) return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(value) {
  const date = parseDate(value)
  if (!date) return '—'
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

export function formatDateShort(value) {
  const date = parseDate(value)
  if (!date) return '—'
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
}

export function formatTime(timestamp) {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}
