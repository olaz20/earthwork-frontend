import { useMemo, useRef, useState } from 'react'
import { Field, PickerField, SegmentedControl, controlClass } from '@/components/forms'
import { BottomSheet, Icon } from '@/components/ui'
import { SURVEY_KIND, sortSurveys, useSurveys } from '@/features/surveys'
// Deep import: small shared helpers that the surveys index does not export.
import { formatFileSize, todayISO } from '@/features/surveys/utils'
import { getErrorMessage } from '@/lib/apiClient'
import { cn } from '@/lib/cn'
import { BOUNDARY_KIND, BOUNDARY_KIND_OPTIONS, INPUT_MODE_OPTIONS } from '../constants'
import { useCreateBoundary } from '../hooks/useBoundaryMutations'
import { parsePastedPoints, validateBoundaryForm } from '../schemas/boundarySchema'
import BoundaryOutline from './BoundaryOutline'

const KNOWN_FIELDS = ['kind', 'recorded_on', 'file', 'points', 'survey_id']

function AddBoundaryForm({ projectId, onClose }) {
  const surveysQuery = useSurveys(projectId)
  const create = useCreateBoundary(projectId)
  const fileInputRef = useRef(null)

  const [kind, setKind] = useState(BOUNDARY_KIND.SITE)
  const [recordedOn, setRecordedOn] = useState(todayISO)
  const [surveyChoice, setSurveyChoice] = useState('') // '' = not linked
  const [mode, setMode] = useState('file')
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [clientErrors, setClientErrors] = useState({})

  const progressSurveys = sortSurveys(
    (surveysQuery.data ?? []).filter((s) => s.kind === SURVEY_KIND.PROGRESS),
  )
  const surveyOptions = [
    { value: '', title: 'Not linked', subtitle: 'Computations will not pick it up automatically' },
    ...progressSurveys.map((s) => ({
      value: String(s.id),
      title: `SRV-${String(s.id).padStart(3, '0')} - ${s.source_filename ?? 'survey'}`,
      subtitle: `Captured: ${s.surveyed_on}`,
    })),
  ]

  const parsed = useMemo(() => parsePastedPoints(text), [text])
  const serverErrors = create.error?.fieldErrors ?? {}
  const errors = { ...serverErrors, ...clientErrors }
  const hasKnownFieldError = KNOWN_FIELDS.some((key) => serverErrors[key])

  const clearError = (key) => {
    setClientErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (create.isError) create.reset()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateBoundaryForm({ kind, recordedOn, mode, file, parsed })
    setClientErrors(found)
    if (Object.keys(found).length > 0) return

    const surveyId = kind === BOUNDARY_KIND.FILL && surveyChoice !== '' ? Number(surveyChoice) : null
    create.mutate(
      { mode, kind, recordedOn, surveyId, file, points: parsed.points },
      { onSuccess: onClose },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md px-space-md py-space-xs">
      <Field label="Boundary Type" error={errors.kind}>
        <SegmentedControl
          name="boundaryKind"
          ariaLabel="Boundary type"
          value={kind}
          options={BOUNDARY_KIND_OPTIONS}
          onChange={(value) => {
            setKind(value)
            clearError('kind')
          }}
        />
      </Field>

      <Field label="Recorded On" htmlFor="boundary-date" error={errors.recorded_on}>
        <div className="relative">
          <Icon
            name="calendar_today"
            size={18}
            className="pointer-events-none absolute top-1/2 left-space-sm -translate-y-1/2 text-on-surface-variant"
          />
          <input
            id="boundary-date"
            type="date"
            value={recordedOn}
            onChange={(event) => {
              setRecordedOn(event.target.value)
              clearError('recorded_on')
            }}
            className={controlClass(
              Boolean(errors.recorded_on),
              'h-9 pr-space-sm pl-9 font-mono text-label-mono-md text-primary',
            )}
          />
        </div>
      </Field>

      {kind === BOUNDARY_KIND.FILL && (
        <PickerField
          label="Linked Progress Survey (optional)"
          icon="terrain"
          value={surveyChoice}
          options={surveyOptions}
          onChange={(value) => {
            setSurveyChoice(value)
            clearError('survey_id')
          }}
          error={errors.survey_id}
        />
      )}

      <Field label="Vertices">
        <SegmentedControl
          name="boundaryInputMode"
          ariaLabel="How to provide vertices"
          value={mode}
          options={INPUT_MODE_OPTIONS}
          onChange={(value) => {
            setMode(value)
            clearError('file')
            clearError('points')
          }}
        />
      </Field>

      {mode === 'file' ? (
        <Field
          label="Vertex File"
          error={errors.file}
          hint="CSV or TXT, one vertex per row in order around the polygon. Columns x,y or easting,northing; a header is optional. Do not repeat the first point at the end."
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            className="sr-only"
            tabIndex={-1}
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null)
              clearError('file')
            }}
          />
          <div
            className={cn(
              'flex items-center justify-between gap-space-sm rounded-sm bg-surface-container-low p-space-sm',
              errors.file && 'ring-1 ring-error',
            )}
          >
            <div className="flex min-w-0 items-center gap-space-xs">
              <Icon name="table_chart" size={18} className="shrink-0 text-on-tertiary-container" />
              <span className="truncate font-mono text-label-mono-sm text-primary">
                {file ? `${file.name} (${formatFileSize(file.size)})` : 'No file selected'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex shrink-0 items-center gap-space-2xs rounded-sm bg-primary px-space-sm py-space-xs text-body-md font-semibold text-on-primary transition-colors hover:bg-primary-container"
            >
              <Icon name="folder_open" size={16} />
              <span>Browse</span>
            </button>
          </div>
        </Field>
      ) : (
        <Field
          label="Coordinates"
          htmlFor="boundary-text"
          error={errors.points}
          hint="One vertex per line: x, y. A header row is optional."
        >
          <textarea
            id="boundary-text"
            rows={6}
            value={text}
            placeholder={'500000, 4000000\n500100, 4000000\n500100, 4000100\n500000, 4000100'}
            onChange={(event) => {
              setText(event.target.value)
              clearError('points')
            }}
            className={controlClass(
              Boolean(errors.points),
              'resize-none p-space-sm font-mono text-label-mono-sm',
            )}
          />
          {text.trim() !== '' && (
            <p
              className={cn(
                'font-mono text-label-mono-sm',
                parsed.error ? 'text-error' : 'text-on-tertiary-container',
              )}
            >
              {parsed.error ??
                `${parsed.points.length} vertices ready${parsed.closingRemoved ? ' (repeated closing vertex removed)' : ''}`}
            </p>
          )}
          {parsed.points.length >= 3 && (
            <div className="rounded-sm bg-surface-container-low p-space-sm">
              <BoundaryOutline points={parsed.points} />
            </div>
          )}
        </Field>
      )}

      {create.isError && !hasKnownFieldError && (
        <p role="alert" className="rounded-sm bg-error-container p-space-xs text-body-sm text-on-error-container">
          {getErrorMessage(create.error)}
        </p>
      )}

      <div className="-mx-space-md flex items-center justify-end gap-space-sm bg-surface-container px-space-md py-space-sm">
        <button
          type="button"
          onClick={onClose}
          className="rounded-sm px-space-md py-space-xs text-label-ui font-semibold tracking-wider text-on-surface-variant uppercase hover:text-on-surface"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={create.isPending}
          className="flex items-center gap-space-xs rounded-sm bg-secondary-container px-space-lg py-space-xs text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95 disabled:opacity-60"
        >
          <Icon
            name={create.isPending ? 'progress_activity' : 'check'}
            size={18}
            className={create.isPending ? 'animate-spin' : undefined}
          />
          <span className="text-label-ui font-semibold tracking-wider uppercase">
            {create.isPending ? 'Saving…' : 'Add Boundary'}
          </span>
        </button>
      </div>
    </form>
  )
}

// The form mounts fresh each time the sheet opens, so its state resets.
export default function AddBoundarySheet({ open, projectId, onClose }) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      icon="crop_free"
      title="Add Boundary"
      subtitle="Site or fill polygon for computations"
    >
      <AddBoundaryForm projectId={projectId} onClose={onClose} />
    </BottomSheet>
  )
}