import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Field, PickerField, SegmentedControl } from '@/components/forms'
import { Card, Icon, Skeleton } from '@/components/ui'
import { PATHS } from '@/config/paths'
import { getUnitLabels } from '@/constants/units'
import { SURVEY_KIND, formatSurveyCode, sortSurveys, useSurveys } from '@/features/surveys'
import { getErrorMessage } from '@/lib/apiClient'
import { formatNumber } from '@/lib/formatters'
import { METHOD_OPTIONS } from '../../constants'
import { useBoundaries } from '@/features/boundaries'
import { useCreateComputation } from '../../hooks/useComputationMutations'
import { PARAM_DEFAULTS, buildPayload, validateParameters } from '../../schemas/computationSchema'
import { formatBoundaryCode, formatComputationCode, sortBoundaries } from '../../utils'
import AdvancedParameters from './AdvancedParameters'
import WizardStepper from './WizardStepper'

// Use the user's pick if it still exists, otherwise the newest item.
const resolveId = (picked, list) => (list.some((item) => item.id === picked) ? picked : (list[0]?.id ?? null))

const surveyOption = (survey) => ({
  value: String(survey.id),
  title: `${formatSurveyCode(survey.id)} - ${survey.source_filename ?? 'survey'}`,
  subtitle: `Captured: ${survey.surveyed_on} • ${formatNumber(survey.point_count, { decimals: 0 })} pts`,
})

const boundaryOption = (boundary) => ({
  value: String(boundary.id),
  title: `${formatBoundaryCode(boundary.id)} - ${boundary.vertex_count} vtx`,
  subtitle: `Recorded: ${boundary.recorded_on}`,
})

function Notice({ children }) {
  return (
    <div className="flex items-start gap-space-xs rounded-sm bg-secondary-fixed p-space-sm text-on-secondary-fixed">
      <Icon name="info" size={16} className="mt-0.5 shrink-0" />
      <p className="text-body-sm leading-tight">{children}</p>
    </div>
  )
}

export default function CalculationWizard({ projectId, project, onCreated }) {
  const unit = getUnitLabels(project?.unit).length
  const surveysQuery = useSurveys(projectId)
  const siteQuery = useBoundaries(projectId, { kind: 'site_boundary', limit: 200 })
  const fillQuery = useBoundaries(projectId, { kind: 'filled_boundary', limit: 200 })
  const create = useCreateComputation(projectId)

  const [picks, setPicks] = useState({}) // the user's own choices; defaults are the newest items
  const [method, setMethod] = useState('grid')
  const [params, setParams] = useState(PARAM_DEFAULTS)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [clientErrors, setClientErrors] = useState({})
  const [queued, setQueued] = useState(null)

  const surveys = surveysQuery.data ?? []
  const initialSurveys = sortSurveys(surveys.filter((s) => s.kind === SURVEY_KIND.INITIAL))
  const progressSurveys = sortSurveys(surveys.filter((s) => s.kind === SURVEY_KIND.PROGRESS))
  const siteBoundaries = sortBoundaries(siteQuery.data?.items ?? [])
  const fillBoundaries = sortBoundaries(fillQuery.data?.items ?? [])

  const initialId = resolveId(picks.initial, initialSurveys)
  const progressId = resolveId(picks.progress, progressSurveys)
  const siteId = resolveId(picks.site, siteBoundaries)
  const fillId = fillBoundaries.some((b) => b.id === picks.fill) ? picks.fill : null // null = auto

  const initialSurvey = initialSurveys.find((s) => s.id === initialId)
  const progressSurvey = progressSurveys.find((s) => s.id === progressId)

  const serverErrors = create.error?.fieldErrors ?? {}
  const errors = { ...serverErrors, ...clientErrors }

  const missing = []
  if (!initialId) missing.push('an initial survey')
  if (!progressId) missing.push('a progress survey')
  if (!siteId) missing.push('a site boundary')
  const canRun = missing.length === 0 && !create.isPending

  // Stepper = readiness: the first unmet requirement is "active"; the method always has a value.
  const done = [Boolean(initialId && progressId), Boolean(siteId), true]
  const firstOpen = done.findIndex((d) => !d)
  const activeIndex = firstOpen === -1 ? 3 : firstOpen
  const steps = ['Surveys', 'Bounds', 'Method', 'Run'].map((label, index) => ({
    label,
    state: index < activeIndex ? 'done' : index === activeIndex ? 'active' : 'todo',
  }))

  const clearError = (key) => {
    setClientErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (create.isError) create.reset()
  }

  const pick = (key, value, errorKey) => {
    setPicks((prev) => ({ ...prev, [key]: value }))
    if (errorKey) clearError(errorKey)
    setQueued(null)
  }

  const changeParam = (key, value) => {
    setParams((prev) => ({ ...prev, [key]: value }))
    clearError(`parameters.${key}`)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateParameters(params, method)
    if (!initialId) found.initial_survey_id = 'Select the initial survey.'
    if (!progressId) found.progress_survey_id = 'Select the progress survey.'
    if (!siteId) found.site_boundary_id = 'Select a site boundary.'
    setClientErrors(found)
    if (Object.keys(found).some((key) => key.startsWith('parameters.'))) setAdvancedOpen(true)
    if (Object.keys(found).length > 0) return

    setQueued(null)
    create.mutate(buildPayload({ method, initialId, progressId, siteId, fillId, params }), {
      onSuccess: (computation) => {
        setQueued(computation)
        onCreated?.(computation)
      },
    })
  }

  const loading = surveysQuery.isLoading || siteQuery.isLoading || fillQuery.isLoading
  const loadError = surveysQuery.error || siteQuery.error || fillQuery.error

  return (
    <Card id="wizard-section" className="flex scroll-mt-24 flex-col gap-space-md p-space-md">
      <div className="flex items-center gap-space-xs">
        <span className="h-2 w-2 rounded-full bg-secondary-container" />
        <h3 className="text-headline-md font-semibold text-primary">Calculation Wizard</h3>
      </div>

      <WizardStepper steps={steps} />

      {loading ? (
        <div className="flex flex-col gap-space-sm">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : loadError ? (
        <p role="alert" className="text-body-sm text-error">
          Could not load surveys or boundaries: {getErrorMessage(loadError)}
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-sm pt-space-xs">
          {(initialSurveys.length === 0 || progressSurveys.length === 0) && (
            <Notice>
              A computation needs an initial survey and a progress survey.{' '}
              <Link to={PATHS.surveys} className="font-semibold underline">
                Upload surveys
              </Link>
              .
            </Notice>
          )}
          {siteBoundaries.length === 0 && (
            <Notice>
              No site boundary found. A site boundary is needed to run a computation.{' '}
              <Link to={`${PATHS.surveys}?boundary=1`} className="font-semibold underline">
                Add a boundary
              </Link>
              .
            </Notice>
          )}

          <PickerField
            label="Initial Base Surface"
            icon="layers"
            aside={
              initialSurvey && (
                <span className="font-mono text-label-mono-sm text-secondary">
                  {formatNumber(initialSurvey.point_count, { decimals: 0 })} pts
                </span>
              )
            }
            value={initialId != null ? String(initialId) : ''}
            options={initialSurveys.map(surveyOption)}
            onChange={(value) => pick('initial', Number(value), 'initial_survey_id')}
            error={errors.initial_survey_id}
            emptyText="No initial survey uploaded yet."
          />

          <PickerField
            label="Comparison Progress Surface"
            icon="terrain"
            aside={
              progressSurvey && (
                <span className="font-mono text-label-mono-sm text-secondary">
                  {formatNumber(progressSurvey.point_count, { decimals: 0 })} pts
                </span>
              )
            }
            value={progressId != null ? String(progressId) : ''}
            options={progressSurveys.map(surveyOption)}
            onChange={(value) => pick('progress', Number(value), 'progress_survey_id')}
            error={errors.progress_survey_id}
            emptyText="No progress survey uploaded yet."
          />

          <PickerField
            label="Site Boundary"
            icon="crop_free"
            value={siteId != null ? String(siteId) : ''}
            options={siteBoundaries.map(boundaryOption)}
            onChange={(value) => pick('site', Number(value), 'site_boundary_id')}
            error={errors.site_boundary_id}
            emptyText="No site boundary available."
          />

          <PickerField
            label="Fill Boundary (optional)"
            icon="filter_vintage"
            value={fillId != null ? String(fillId) : ''}
            options={[
              {
                value: '',
                title: 'Auto',
                subtitle: 'Latest one linked to the progress survey, if any',
              },
              ...fillBoundaries.map(boundaryOption),
            ]}
            onChange={(value) => pick('fill', value === '' ? null : Number(value), 'fill_boundary_id')}
            error={errors.fill_boundary_id}
          />

          <Field label="Algorithm Model" error={errors.method}>
            <SegmentedControl
              name="computationMethod"
              ariaLabel="Algorithm model"
              value={method}
              options={METHOD_OPTIONS.map((o) => ({ value: o.value, label: o.label, sub: o.sub }))}
              onChange={(value) => {
                setMethod(value)
                clearError('method')
              }}
            />
          </Field>

          <AdvancedParameters
            open={advancedOpen}
            onToggle={setAdvancedOpen}
            method={method}
            values={params}
            onChange={changeParam}
            errors={errors}
            unit={unit}
            onReset={(defaults) => {
              setParams(defaults)
              setClientErrors({})
            }}
          />

          {create.isError && (
            <p role="alert" className="rounded-sm bg-error-container p-space-xs text-body-sm text-on-error-container">
              {getErrorMessage(create.error)}
            </p>
          )}

          {queued && (
            <div
              role="status"
              className="flex items-center gap-space-xs rounded-sm bg-tertiary-fixed p-space-sm text-on-tertiary-fixed"
            >
              <Icon name="done_all" size={16} className="shrink-0" />
              <span className="text-body-sm font-semibold">
                {formatComputationCode(queued.id)} is {queued.status}. Follow it in the audit log below.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={!canRun}
            className="mt-space-xs flex h-11 w-full items-center justify-center gap-space-sm rounded-sm bg-secondary-container text-headline-md font-semibold text-on-secondary-container shadow-md transition-all hover:bg-secondary hover:text-on-secondary active:scale-[0.99] disabled:opacity-60"
          >
            <Icon
              name={create.isPending ? 'progress_activity' : 'rocket_launch'}
              size={20}
              className={create.isPending ? 'animate-spin' : undefined}
            />
            <span>{create.isPending ? 'Submitting…' : 'Run Computation'}</span>
          </button>
          {missing.length > 0 && (
            <p className="text-center text-body-sm text-on-surface-variant">Still needed: {missing.join(', ')}.</p>
          )}
        </form>
      )}
    </Card>
  )
}