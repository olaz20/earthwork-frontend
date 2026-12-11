import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Field, SegmentedControl, controlClass } from '@/components/forms'
import { BottomSheet, Icon, Skeleton } from '@/components/ui'
import { PATHS } from '@/config/paths'
import { getUnitLabels } from '@/constants/units'
import { formatSurveyCode } from '@/features/surveys'
// Deep imports on purpose: the volume feature's index imports this feature, so going through
// it would create an import cycle.
import { useComputations } from '@/features/volume/hooks/useComputations'
import {
  formatBoundaryCode,
  formatComputationCode,
  methodLabel,
  sortComputations,
} from '@/features/volume/utils'
import { getErrorMessage } from '@/lib/apiClient'
import { formatDate, formatSigned } from '@/lib/formatters'
import { REPORT_FORMAT_OPTIONS, TITLE_MAX } from '../constants'
import { useExportReport } from '../hooks/useReportMutations'

function GenerateForm({ projectId, project, onClose }) {
  const unitLabels = getUnitLabels(project?.unit)
  const computationsQuery = useComputations(projectId, { limit: 200 })
  const exportReport = useExportReport(projectId)

  const [choice, setChoice] = useState(null)
  const [title, setTitle] = useState('')
  const [format, setFormat] = useState('pdf')
  const [clientErrors, setClientErrors] = useState({})

  // Reports can only be made from completed computations.
  const completed = sortComputations(
    (computationsQuery.data?.items ?? []).filter((c) => c.status === 'completed'),
  )
  const computationId = completed.some((c) => c.id === choice) ? choice : (completed[0]?.id ?? null)
  const selected = completed.find((c) => c.id === computationId)

  const errors = { ...(exportReport.error?.fieldErrors ?? {}), ...clientErrors }

  const clearError = (key) => {
    setClientErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (exportReport.isError) exportReport.reset()
  }

  const optionLabel = (c) =>
    `${formatComputationCode(c.id)}: ${methodLabel(c.method, c.parameters, unitLabels.length)} (Net ${formatSigned(
      c.results?.net_volume,
      { decimals: 0 },
    )} ${unitLabels.volume}, ${formatDate(c.completed_at ?? c.created_at)})`

  const inputText = selected
    ? [
        selected.inputs?.initial_survey_id != null &&
          `Initial ${formatSurveyCode(selected.inputs.initial_survey_id)}`,
        selected.inputs?.progress_survey_id != null &&
          `Progress ${formatSurveyCode(selected.inputs.progress_survey_id)}`,
        selected.inputs?.site_boundary_id != null &&
          `Site ${formatBoundaryCode(selected.inputs.site_boundary_id)}`,
        selected.inputs?.fill_boundary_id != null &&
          `Fill ${formatBoundaryCode(selected.inputs.fill_boundary_id)}`,
      ]
        .filter(Boolean)
        .join(' · ')
    : ''

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = title.trim()
    const found = {}
    if (!computationId) found.computation_id = 'Choose a completed computation.'
    if (trimmed.length > TITLE_MAX) found.title = `Use ${TITLE_MAX} characters or fewer.`
    setClientErrors(found)
    if (Object.keys(found).length > 0) return

    exportReport.mutate({ computationId, format, title: trimmed }, { onSuccess: onClose })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md px-space-md py-space-xs">
      {computationsQuery.isLoading ? (
        <div className="flex flex-col gap-space-sm">
          <Skeleton className="h-16" />
          <Skeleton className="h-12" />
        </div>
      ) : completed.length === 0 ? (
        <div className="flex items-start gap-space-xs rounded-sm bg-secondary-fixed p-space-sm text-on-secondary-fixed">
          <Icon name="info" size={16} className="mt-0.5 shrink-0" />
          <p className="text-body-sm leading-tight">
            There is no completed computation yet. A report is generated from a completed run.{' '}
            <Link to={PATHS.volume} className="font-semibold underline">
              Run a computation
            </Link>
            .
          </p>
        </div>
      ) : (
        <Field
          label="Source Computation"
          htmlFor="report-computation"
          error={errors.computation_id}
          hint={inputText || undefined}
        >
          <div className="relative">
            <select
              id="report-computation"
              value={computationId != null ? String(computationId) : ''}
              onChange={(event) => {
                setChoice(Number(event.target.value))
                clearError('computation_id')
              }}
              className={controlClass(
                Boolean(errors.computation_id),
                'h-11 appearance-none truncate pr-8 pl-space-sm font-mono text-label-mono-sm',
              )}
            >
              {completed.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {optionLabel(c)}
                </option>
              ))}
            </select>
            <Icon
              name="expand_more"
              size={20}
              className="pointer-events-none absolute top-1/2 right-space-sm -translate-y-1/2 text-secondary"
            />
          </div>
        </Field>
      )}

      <Field
        label="Report Title"
        htmlFor="report-title"
        error={errors.title}
        hint="Optional. Leave empty to use the default title."
      >
        <input
          id="report-title"
          type="text"
          value={title}
          placeholder={`${project?.name ?? 'Project'} - Earthwork report`}
          onChange={(event) => {
            setTitle(event.target.value)
            clearError('title')
          }}
          className={controlClass(Boolean(errors.title), 'h-10 px-space-sm text-body-md')}
        />
      </Field>

      <Field label="Output Format" error={errors.format}>
        <SegmentedControl
          name="reportFormat"
          ariaLabel="Output format"
          value={format}
          options={REPORT_FORMAT_OPTIONS}
          onChange={(value) => {
            setFormat(value)
            clearError('format')
          }}
        />
      </Field>

      {exportReport.isError && (
        <p
          role="alert"
          className="rounded-sm bg-error-container p-space-xs text-body-sm text-on-error-container"
        >
          {getErrorMessage(exportReport.error)}
        </p>
      )}

      <div className="flex items-center justify-end gap-space-sm bg-surface-container px-space-md py-space-sm -mx-space-md">
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm px-space-md py-space-xs text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase hover:text-on-surface"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={exportReport.isPending || completed.length === 0}
          className="flex items-center gap-space-xs rounded-sm bg-secondary-container px-space-lg py-space-xs text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95 disabled:opacity-60"
        >
          <Icon
            name={exportReport.isPending ? 'progress_activity' : 'download_for_offline'}
            size={18}
            className={exportReport.isPending ? 'animate-spin' : undefined}
          />
          <span className="text-label-ui font-semibold tracking-wider uppercase">
            {exportReport.isPending ? 'Generating…' : `Generate & Download ${format.toUpperCase()}`}
          </span>
        </button>
      </div>
    </form>
  )
}

// The form mounts fresh each time the sheet opens, so its state resets.
export default function GenerateReportSheet({ open, projectId, project, onClose }) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      icon="post_add"
      title="Generate Report"
      subtitle="Create a PDF or XLSX from a completed run"
    >
      <GenerateForm projectId={projectId} project={project} onClose={onClose} />
    </BottomSheet>
  )
}