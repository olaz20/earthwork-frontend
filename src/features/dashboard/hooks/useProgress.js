import { useQuery } from '@tanstack/react-query'
import { getProgressSeries, getProgressSummary, progressKeys } from '../api/dashboardApi'

export function useProgressSummary(projectId, params) {
  return useQuery({
    queryKey: progressKeys.summary(projectId, params),
    queryFn: ({ signal }) => getProgressSummary(projectId, params, signal),
    enabled: projectId != null,
  })
}

export function useProgressSeries(projectId, params) {
  return useQuery({
    queryKey: progressKeys.series(projectId, params),
    queryFn: ({ signal }) => getProgressSeries(projectId, params, signal),
    enabled: projectId != null,
  })
}
