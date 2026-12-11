import { useQuery } from '@tanstack/react-query'
import { listReports, reportKeys } from '../api/reportsApi'

export function useReports(projectId, params = { limit: 200 }) {
  return useQuery({
    queryKey: reportKeys.list(projectId, params),
    queryFn: ({ signal }) => listReports(projectId, params, signal),
    enabled: projectId != null,
  })
}