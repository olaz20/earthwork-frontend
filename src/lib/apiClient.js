import { env } from '@/config/env'

export class ApiError extends Error {
  constructor(message, { status = 0, detail = null, fieldErrors = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
    this.fieldErrors = fieldErrors
  }
}

function buildUrl(path, query) {
  const url = `${env.apiBaseUrl}${env.apiPrefix}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value))
  })
  const qs = params.toString()
  return qs ? `${url}?${qs}` : url
}

// FastAPI 422: { detail: [{ loc: ['body', 'name'], msg, type }] }
function parseValidation(detail) {
  const fieldErrors = {}
  const messages = []
  detail.forEach((item) => {
    const loc = Array.isArray(item.loc)
      ? item.loc.filter((part) => !['body', 'query', 'path'].includes(part))
      : []
    const field = loc.join('.')
    const msg = item.msg ?? 'Invalid value'
    if (field && !fieldErrors[field]) fieldErrors[field] = msg
    messages.push(field ? `${field}: ${msg}` : msg)
  })
  return { fieldErrors, message: messages.join(' · ') }
}

async function readError(response) {
  let body = null
  try {
    body = await response.json()
  } catch {
    // body was not JSON
  }
  const detail = body?.detail ?? null
  const status = response.status

  if (status === 422 && Array.isArray(detail)) {
    const { fieldErrors, message } = parseValidation(detail)
    return new ApiError(message || 'Validation failed.', { status, detail, fieldErrors })
  }
  if (typeof detail === 'string') return new ApiError(detail, { status, detail })
  if (status === 413) return new ApiError('The file is too large to upload.', { status, detail })
  if (status >= 500) {
    return new ApiError('The server ran into a problem. Please try again.', { status, detail })
  }
  return new ApiError(`Request failed (${status}).`, { status, detail })
}

async function request(method, path, { query, json, formData, signal, responseType = 'json' } = {}) {
  const headers = { Accept: 'application/json' }
  let body
  if (formData) {
    body = formData // let the browser set the multipart boundary
  } else if (json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  }

  let response
  try {
    response = await fetch(buildUrl(path, query), { method, headers, body, signal })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new ApiError('Cannot reach the server. Check your connection and try again.', {
      status: 0,
    })
  }

  if (!response.ok) throw await readError(response)
  if (response.status === 204) return null
  if (responseType === 'blob') return response.blob()
  return response.json()
}

export const apiClient = {
  get: (path, options) => request('GET', path, options),
  post: (path, options) => request('POST', path, options),
  patch: (path, options) => request('PATCH', path, options),
  delete: (path, options) => request('DELETE', path, options),
}

export function getErrorMessage(error) {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}
