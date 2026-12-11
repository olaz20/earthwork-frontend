import { apiClient } from '@/lib/apiClient'

export const projectKeys = {
  list: (params) => ['projects', 'list', params ?? {}],
  detail: (projectId) => ['projects', projectId, 'detail'],
}

export const listProjects = (params, signal) => apiClient.get('/projects', { query: params, signal })
export const getProject = (projectId, signal) => apiClient.get(`/projects/${projectId}`, { signal })
export const createProject = (body) => apiClient.post('/projects', { json: body })
export const updateProject = (projectId, body) =>
  apiClient.patch(`/projects/${projectId}`, { json: body })
export const deleteProject = (projectId) => apiClient.delete(`/projects/${projectId}`)
