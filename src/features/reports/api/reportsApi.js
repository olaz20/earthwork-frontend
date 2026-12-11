import { apiClient } from '@/lib/apiClient'

export const reportKeys = {
  all: (projectId) => ['projects', projectId, 'reports'],
  list: (projectId, params) => ['projects', projectId, 'reports', 'list', params ?? {}],
}

// Returns { items, total, limit, offset }
export const listReports = (projectId, params, signal) =>
  apiClient.get(`/projects/${projectId}/reports`, { query: params, signal })

// format: pdf | xlsx. Title is optional (max 150); when omitted the backend supplies a default.
export function generateReport(projectId, { computationId, format, title }) {
  const body = { computation_id: computationId, format }
  if (title) body.title = title
  return apiClient.post(`/projects/${projectId}/reports`, { json: body })
}

// The download endpoint returns a file, not JSON.
export const downloadReport = (projectId, reportId) =>
  apiClient.get(`/projects/${projectId}/reports/${reportId}/download`, { responseType: 'blob' })