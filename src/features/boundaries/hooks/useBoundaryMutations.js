import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  boundaryKeys,
  createBoundaryJson,
  deleteBoundary,
  uploadBoundary,
} from '../api/boundariesApi'

// One hook for both input methods: mode 'file' uploads, mode 'paste' sends JSON points.
export function useCreateBoundary(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (variables) =>
      variables.mode === 'file'
        ? uploadBoundary(projectId, variables)
        : createBoundaryJson(projectId, variables),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boundaryKeys.all(projectId) }),
  })
}

export function useDeleteBoundary(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (boundaryId) => deleteBoundary(projectId, boundaryId),
    onSuccess: (_data, boundaryId) => {
      queryClient.removeQueries({ queryKey: boundaryKeys.detail(projectId, boundaryId) })
      return queryClient.invalidateQueries({ queryKey: boundaryKeys.all(projectId) })
    },
  })
}