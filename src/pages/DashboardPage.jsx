import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { getUnitLabels } from '@/constants/units'
import {
  MilestoneChart,
  ProjectSummaryCard,
  QuickActions,
  RecentComputations,
  SyncBanner,
  VolumeBalance,
  useProgressSeries,
  useProgressSummary,
} from '@/features/dashboard'
import { useActiveProject } from '@/features/projects'
import { useComputations } from '@/features/volume'

export default function DashboardPage() {
  const queryClient = useQueryClient()
  const { project, projectId } = useActiveProject()
  const unitLabels = getUnitLabels(project?.unit)

  const summary = useProgressSummary(projectId)
  const series = useProgressSeries(projectId)
  // limit 50 (API default). If a project has more, the newest may not be in this page.
  const computations = useComputations(projectId, { limit: 50 })

  // Every project-scoped query key starts with ['projects', projectId]
  const isRefreshing = useIsFetching({ queryKey: ['projects', projectId] }) > 0
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['projects', projectId] })

  return (
    <div className="flex flex-col gap-space-md">
      <ProjectSummaryCard project={project} />
      <QuickActions />
      <VolumeBalance
        summary={summary.data}
        isLoading={summary.isLoading}
        error={summary.error}
        onRetry={summary.refetch}
        unitLabels={unitLabels}
      />
      <MilestoneChart
        series={series.data}
        isLoading={series.isLoading}
        error={series.error}
        onRetry={series.refetch}
      />
      <RecentComputations
        data={computations.data}
        isLoading={computations.isLoading}
        error={computations.error}
        onRetry={computations.refetch}
        unitLabels={unitLabels}
      />
      <SyncBanner
        baseDate={summary.data?.initial_survey_date}
        latestComputed={summary.data?.has_data ? summary.data.latest_survey_computed : undefined}
        updatedAt={summary.dataUpdatedAt}
        isRefreshing={isRefreshing}
        onRefresh={refresh}
      />
    </div>
  )
}
