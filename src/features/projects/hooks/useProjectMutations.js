import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createProject, deleteProject, updateProject } from '../api/projectsApi'

const LIST_KEY = ['projects', 'list']

export function useCreateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProject,
    // Returning the promise keeps the sheet open until the list is fresh.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: LIST_KEY }),
  })
}

export function useUpdateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }) => updateProject(id, body),
    onSuccess: (_data, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: LIST_KEY }),
        // CRS/unit changes can affect everything under the project
        queryClient.invalidateQueries({ queryKey: ['projects', id] }),
      ]),
  })
}

export function useDeleteProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['projects', id] })
      return queryClient.invalidateQueries({ queryKey: LIST_KEY })
    },
  })
}