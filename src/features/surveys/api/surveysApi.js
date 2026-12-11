import { apiClient } from '@/lib/apiClient'

export const surveyKeys = {
  all: (projectId) => ['projects', projectId, 'surveys'],
  list: (projectId, params) => ['projects', projectId, 'surveys', 'list', params ?? {}],
  points: (projectId, surveyId, params) => [
    'projects',
    projectId,
    'surveys',
    surveyId,
    'points',
    params ?? {},
  ],
}

export const listSurveys = (projectId, params, signal) =>
  apiClient.get(`/projects/${projectId}/surveys`, { query: params, signal })

// multipart/form-data. apiClient does not set Content-Type, so the browser adds the boundary.
export function uploadSurvey(projectId, { kind, surveyedOn, file }) {
  const formData = new FormData()
  formData.append('kind', kind)
  formData.append('surveyed_on', surveyedOn)
  formData.append('file', file)
  return apiClient.post(`/projects/${projectId}/surveys`, { formData })
}

export const deleteSurvey = (projectId, surveyId) =>
  apiClient.delete(`/projects/${projectId}/surveys/${surveyId}`)

export const getSurveyPoints = (projectId, surveyId, params, signal) =>
  apiClient.get(`/projects/${projectId}/surveys/${surveyId}/points`, { query: params, signal })