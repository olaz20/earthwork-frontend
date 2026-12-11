import { useQuery } from '@tanstack/react-query'
import { getProject, listProjects, projectKeys } from '../api/projectsApi'

export function useProjects(params = { limit: 200 }) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: ({ signal }) => listProjects(params, signal),
  })
}

export function useProject(projectId) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: ({ signal }) => getProject(projectId, signal),
    enabled: projectId != null,
  })
}
