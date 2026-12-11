import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Icon, Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { getUnitLabels } from '@/constants/units'
import { useActiveProject } from '@/features/projects'
import {
  GenerateReportSheet,
  REPORTS_PAGE_SIZE,
  ReportCard,
  ReportsSummary,
  SourcePreview,
  sortReports,
  useDownloadReport,
  useReports,
} from '@/features/reports'
import { pickFeatured, sortComputations, useComputations } from '@/features/volume'
import { getErrorMessage } from '@/lib/apiClient'

const STEP = 10

export default function ReportsPage() {
  const { projectId, project } = useActiveProject()
  const unitLabels = getUnitLabels(project?.unit)
  const [searchParams, setSearchParams] = useSearchParams()

  // The sheet is driven by the URL (?new=1) so /reports/new and the dashboard button can open it.
  const sheetOpen = searchParams.get('new') === '1'
  const openSheet = () => setSearchParams({ new: '1' })
  const closeSheet = () => setSearchParams({})

  const reportsQuery = useReports(projectId)
  const computationsQuery = useComputations(projectId, { limit: 200 })
  const download = useDownloadReport(projectId)
  const [visible, setVisible] = useState(REPORTS_PAGE_SIZE)

  const reports = useMemo(() => sortReports(reportsQuery.data?.items ?? []), [reportsQuery.data])
  const sortedComputations = useMemo(
    () => sortComputations(computationsQuery.data?.items ?? []),
    [computationsQuery.data],
  )
  const computationsById = useMemo(
    () => new Map(sortedComputations.map((c) => [c.id, c])),
    [sortedComputations],
  )
  const latestCompleted = pickFeatured(sortedComputations, null)

  const shown = reports.slice(0, visible)
  const remaining = reports.length - shown.length

  let list
  if (reportsQuery.isLoading) {
    list = (
      <>
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </>
    )
  } else if (reportsQuery.error) {
    list = (
      <ErrorState
        title="Could not load reports"
        message={getErrorMessage(reportsQuery.error)}
        onRetry={reportsQuery.refetch}
      />
    )
  } else if (reports.length === 0) {
    list = (
      <EmptyState
        icon="description"
        title="No reports yet"
        message="Generate a PDF or XLSX report from a completed computation."
        action={
          <Button variant="primary" onClick={openSheet}>
            Generate report
          </Button>
        }
      />
    )
  } else {
    list = (
      <>
        {shown.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            computation={computationsById.get(report.computation_id)}
            unitLabels={unitLabels}
            onDownload={(r) => download.mutate({ id: r.id, filename: r.filename })}
            downloading={download.isPending && download.variables?.id === report.id}
          />
        ))}
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setVisible((v) => v + STEP)}
            className="flex w-full items-center justify-center gap-space-xs rounded-sm bg-surface-container-low py-space-sm text-label-ui text-on-surface-variant transition-colors hover:text-primary"
          >
            <span>Show more ({remaining} older)</span>
            <Icon name="arrow_downward" size={14} />
          </button>
        )}
        {remaining <= 0 && reports.length > REPORTS_PAGE_SIZE && (
          <button
            type="button"
            onClick={() => setVisible(REPORTS_PAGE_SIZE)}
            className="flex w-full items-center justify-center gap-space-xs rounded-sm bg-surface-container-low py-space-sm text-label-ui text-on-surface-variant transition-colors hover:text-primary"
          >
            <span>Show fewer</span>
            <Icon name="arrow_upward" size={14} />
          </button>
        )}
      </>
    )
  }

  return (
    <div className="flex flex-col gap-space-lg pb-space-2xl">
      <div className="flex items-center justify-between gap-space-sm">
        <div className="flex min-w-0 flex-col">
          <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
            Documentation
          </span>
          <h2 className="truncate text-headline-lg-mobile font-semibold text-primary">Reports Management</h2>
        </div>
        <button
          type="button"
          onClick={openSheet}
          className="flex shrink-0 items-center justify-center gap-space-xs rounded-sm bg-secondary-container px-space-md py-space-xs text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95"
        >
          <Icon name="add_circle" size={18} />
          <span className="text-label-ui font-semibold tracking-wider uppercase">Generate Report</span>
        </button>
      </div>

      <ReportsSummary reports={reports} isLoading={reportsQuery.isLoading} />

      <section className="flex flex-col gap-space-xs">
        <div className="flex items-center justify-between px-space-xs">
          <span className="text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase">
            Generated Reports
          </span>
          <span className="font-mono text-label-mono-sm font-medium text-secondary">Sorted by: Recent</span>
        </div>

        {download.isError && (
          <p
            role="alert"
            className="rounded-sm bg-error-container p-space-xs text-body-sm text-on-error-container"
          >
            Download failed: {getErrorMessage(download.error)}
          </p>
        )}

        {list}
      </section>

      <SourcePreview computation={latestCompleted} project={project} unitLabels={unitLabels} />

      <GenerateReportSheet
        open={sheetOpen}
        projectId={projectId}
        project={project}
        onClose={closeSheet}
      />
    </div>
  )
}