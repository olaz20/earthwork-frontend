import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createComputation } from '../api/computationsApi'

// The API answers 202 (queued). The list query then polls until the run finishes.
export function useCreateComputation(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body) => createComputation(projectId, body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'computations'] }),
  })
}