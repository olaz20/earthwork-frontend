import { apiClient } from '@/lib/apiClient'

export const boundaryKeys = {
  all: (projectId) => ['projects', projectId, 'boundaries'],
  list: (projectId, params) => ['projects', projectId, 'boundaries', 'list', params ?? {}],
  detail: (projectId, boundaryId) => ['projects', projectId, 'boundaries', boundaryId],
}

// Returns { items, total, limit, offset }. kind: site_boundary | filled_boundary
export const listBoundaries = (projectId, params, signal) =>
  apiClient.get(`/projects/${projectId}/boundaries`, { query: params, signal })

// Boundary plus ordered vertices ({ seq, x, y }) and area (project units²)
export const getBoundary = (projectId, boundaryId, signal) =>
  apiClient.get(`/projects/${projectId}/boundaries/${boundaryId}`, { signal })

// multipart/form-data (CSV/TXT). survey_id only applies to fill boundaries.
export function uploadBoundary(projectId, { kind, recordedOn, surveyId, file }) {
  const formData = new FormData()
  formData.append('kind', kind)
  formData.append('recorded_on', recordedOn)
  if (surveyId != null) formData.append('survey_id', String(surveyId))
  formData.append('file', file)
  return apiClient.post(`/projects/${projectId}/boundaries`, { formData })
}

// JSON body: at least 3 points, first point NOT repeated at the end.
export function createBoundaryJson(projectId, { kind, recordedOn, surveyId, points }) {
  const body = { kind, recorded_on: recordedOn, points }
  if (surveyId != null) body.survey_id = surveyId
  return apiClient.post(`/projects/${projectId}/boundaries/json`, { json: body })
}

export const deleteBoundary = (projectId, boundaryId) =>
  apiClient.delete(`/projects/${projectId}/boundaries/${boundaryId}`)