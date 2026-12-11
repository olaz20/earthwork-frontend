import { useQuery } from '@tanstack/react-query'
import { computationKeys, listComputations } from '../api/computationsApi'
import { ACTIVE_STATUSES } from '../constants'

export function useComputations(projectId, params) {
  return useQuery({
    queryKey: computationKeys.list(projectId, params),
    queryFn: ({ signal }) => listComputations(projectId, params, signal),
    enabled: projectId != null,
    // Computations run in the background: keep polling while any is pending/running.
    refetchInterval: (query) =>
      query.state.data?.items?.some((c) => ACTIVE_STATUSES.includes(c.status)) ? 3000 : false,
  })
}
