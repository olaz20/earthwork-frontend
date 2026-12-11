import { apiClient } from '@/lib/apiClient'

export const computationKeys = {
  list: (projectId, params) => ['projects', projectId, 'computations', 'list', params ?? {}],
  detail: (projectId, compId) => ['projects', projectId, 'computations', compId],
}

export const listComputations = (projectId, params, signal) =>
  apiClient.get(`/projects/${projectId}/computations`, { query: params, signal })

export const getComputation = (projectId, compId, signal) =>
  apiClient.get(`/projects/${projectId}/computations/${compId}`, { signal })

// Returns 202: the computation is only queued. Poll getComputation until completed/failed.
export const createComputation = (projectId, body) =>
  apiClient.post(`/projects/${projectId}/computations`, { json: body })
