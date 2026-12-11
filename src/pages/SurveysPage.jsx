import { useMemo, useState } from 'react'
import { Skeleton } from '@/components/ui'
import { EmptyState, ErrorState } from '@/components/feedback'
import { BoundariesSection } from '@/features/boundaries'
import { useActiveProject } from '@/features/projects'
import {
  CoordinatePreview,
  DeleteSurveyDialog,
  SURVEY_KIND,
  SurveyCard,
  SurveysSummary,
  UploadSurveyCard,
  sortSurveys,
  useSurveys,
} from '@/features/surveys'
import { getErrorMessage } from '@/lib/apiClient'

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function SurveysPage() {
  const { projectId, project } = useActiveProject()
  const { data, isLoading, error, refetch } = useSurveys(projectId)

  const [selectedId, setSelectedId] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const surveys = useMemo(() => sortSurveys(data ?? []), [data])
  // Preview the chosen survey, or the newest one by default (also covers a deleted selection).
  const selected = surveys.find((s) => s.id === selectedId) ?? surveys[0] ?? null
  const hasInitial = surveys.some((s) => s.kind === SURVEY_KIND.INITIAL)

  const handleView = (survey) => {
    setSelectedId(survey.id)
    scrollToId('coordinate-preview')
  }

  let list
  if (isLoading) {
    list = (
      <>
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </>
    )
  } else if (error) {
    list = <ErrorState title="Could not load surveys" message={getErrorMessage(error)} onRetry={refetch} />
  } else if (surveys.length === 0) {
    list = (
      <EmptyState
        icon="polyline"
        title="No surveys yet"
        message="Upload an initial topo (baseline) first, then progress surveys."
      />
    )
  } else {
    list = surveys.map((survey) => (
      <SurveyCard
        key={survey.id}
        survey={survey}
        selected={survey.id === selected?.id}
        onView={handleView}
        onDelete={setDeleting}
      />
    ))
  }

  return (
    <div className="flex flex-col gap-space-lg pb-space-2xl">
      <SurveysSummary
        surveys={surveys}
        project={project}
        isLoading={isLoading}
        onUploadClick={() => scrollToId('upload-survey')}
      />

      <section className="flex flex-col gap-space-sm">
        <div className="flex items-center justify-between gap-space-xs px-space-xs">
          <span className="text-label-ui tracking-wider text-on-surface-variant uppercase">
            Registered Datasets
          </span>
          <span className="font-mono text-label-mono-sm text-on-surface-variant">
            Sorted by: Survey Date (Desc)
          </span>
        </div>
        {list}
      </section>

      <BoundariesSection projectId={projectId} project={project} />

      <UploadSurveyCard
        projectId={projectId}
        hasInitial={hasInitial}
        onUploaded={(survey) => setSelectedId(survey.id)}
      />

      <CoordinatePreview
        key={selected?.id ?? 'none'}
        projectId={projectId}
        survey={selected}
        project={project}
      />

      <DeleteSurveyDialog projectId={projectId} survey={deleting} onClose={() => setDeleting(null)} />
    </div>
  )
}