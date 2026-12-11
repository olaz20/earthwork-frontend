import { apiClient } from '@/lib/apiClient'

export const progressKeys = {
  summary: (projectId, params) => ['projects', projectId, 'progress', 'summary', params ?? {}],
  series: (projectId, params) => ['projects', projectId, 'progress', 'series', params ?? {}],
}

export const getProgressSummary = (projectId, params, signal) =>
  apiClient.get(`/projects/${projectId}/progress/summary`, { query: params, signal })

export const getProgressSeries = (projectId, params, signal) =>
  apiClient.get(`/projects/${projectId}/progress`, { query: params, signal })
