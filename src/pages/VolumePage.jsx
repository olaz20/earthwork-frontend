import { useMemo, useState } from 'react'
import { Icon, Skeleton } from '@/components/ui'
import { ErrorState } from '@/components/feedback'
import { getUnitLabels } from '@/constants/units'
import { useActiveProject } from '@/features/projects'
import {
  ActiveRunBanner,
  AuditLog,
  CalculationWizard,
  LatestResultCard,
  isActiveStatus,
  pickFeatured,
  sortComputations,
  useComputations,
} from '@/features/volume'
import { getErrorMessage } from '@/lib/apiClient'

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function VolumePage() {
  const { projectId, project } = useActiveProject()
  const unitLabels = getUnitLabels(project?.unit)

  // Up to 200 runs (the API maximum). The hook polls while any run is pending/running.
  const { data, isLoading, error, refetch } = useComputations(projectId, { limit: 200 })
  const [selectedId, setSelectedId] = useState(null)

  const computations = useMemo(() => sortComputations(data?.items ?? []), [data])
  const active = computations.filter((c) => isActiveStatus(c.status))
  const featured = pickFeatured(computations, selectedId)

  const handleSelect = (run) => {
    setSelectedId(run.id)
    scrollToId('latest-result')
  }

  let latest
  if (isLoading) {
    latest = <Skeleton className="h-72" />
  } else if (error) {
    latest = (
      <ErrorState title="Could not load computations" message={getErrorMessage(error)} onRetry={refetch} />
    )
  } else {
    latest = <LatestResultCard computation={featured} projectId={projectId} unitLabels={unitLabels} />
  }

  return (
    <div className="flex flex-col gap-space-lg pb-space-2xl">
      <ActiveRunBanner active={active} project={project} />

      <div className="flex items-center justify-between gap-space-sm">
        <div>
          <h2 className="text-headline-lg-mobile font-semibold text-on-surface">Volume Computations</h2>
          <p className="text-body-sm text-on-surface-variant">Cut and fill between two surveys</p>
        </div>
        <button
          type="button"
          onClick={() => scrollToId('wizard-section')}
          className="flex h-9 shrink-0 items-center gap-space-2xs rounded-sm bg-secondary-container px-space-md text-body-md font-semibold text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95"
        >
          <Icon name="add_circle" size={18} />
          <span>New Run</span>
        </button>
      </div>

      {latest}

      <CalculationWizard projectId={projectId} project={project} />

      <AuditLog
        computations={computations}
        total={data?.total}
        selectedId={featured?.id ?? null}
        onSelect={handleSelect}
        unitLabels={unitLabels}
      />
    </div>
  )
}