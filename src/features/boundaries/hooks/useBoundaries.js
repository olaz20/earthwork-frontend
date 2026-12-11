import { useQuery } from '@tanstack/react-query'
import { boundaryKeys, getBoundary, listBoundaries } from '../api/boundariesApi'

export function useBoundaries(projectId, params) {
  return useQuery({
    queryKey: boundaryKeys.list(projectId, params),
    queryFn: ({ signal }) => listBoundaries(projectId, params, signal),
    enabled: projectId != null,
  })
}

export function useBoundary(projectId, boundaryId) {
  return useQuery({
    queryKey: boundaryKeys.detail(projectId, boundaryId),
    queryFn: ({ signal }) => getBoundary(projectId, boundaryId, signal),
    enabled: projectId != null && boundaryId != null,
  })
}