import { useRef, useState } from 'react'
import { Field, SegmentedControl, controlClass } from '@/components/forms'
import { Card, Icon } from '@/components/ui'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/apiClient'
import { formatNumber } from '@/lib/formatters'
import { SURVEY_KIND, SURVEY_KIND_OPTIONS } from '../constants'
import { useUploadSurvey } from '../hooks/useSurveyMutations'
import { validateUploadForm } from '../schemas/uploadSchema'
import { formatFileSize, formatSurveyCode, todayISO } from '../utils'

const KNOWN_FIELDS = ['kind', 'surveyed_on', 'file']

export default function UploadSurveyCard({ projectId, hasInitial, onUploaded }) {
  const upload = useUploadSurvey(projectId)
  const fileInputRef = useRef(null)

  const [kindChoice, setKindChoice] = useState(null)
  const [surveyedOn, setSurveyedOn] = useState(todayISO)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [clientErrors, setClientErrors] = useState({})
  const [uploaded, setUploaded] = useState(null)

  // Until the user picks, default to progress once a baseline already exists.
  const kind = kindChoice ?? (hasInitial ? SURVEY_KIND.PROGRESS : SURVEY_KIND.INITIAL)

  const serverErrors = upload.error?.fieldErrors ?? {}
  const errors = { ...serverErrors, ...clientErrors }
  const hasKnownFieldError = KNOWN_FIELDS.some((key) => serverErrors[key])

  const clearError = (field) => {
    setClientErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
    if (upload.isError) upload.reset()
  }

  const pickFile = (picked) => {
    if (!picked) return
    setFile(picked)
    setUploaded(null)
    clearError('file')
  }

  const resetForm = () => {
    setFile(null)
    setClientErrors({})
    setUploaded(null)
    upload.reset()
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateUploadForm({ kind, surveyedOn, file })
    setClientErrors(found)
    if (Object.keys(found).length > 0) return

    upload.mutate(
      { kind, surveyedOn, file },
      {
        onSuccess: (survey) => {
          setUploaded(survey)
          setFile(null)
          setKindChoice(null)
          if (fileInputRef.current) fileInputRef.current.value = ''
          onUploaded?.(survey)
        },
      },
    )
  }

  const badge = upload.isPending ? 'Uploading' : file ? 'Ready' : 'Select file'

  return (
    <Card id="upload-survey" className="scroll-mt-24 shadow-md">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-md p-space-md">
        <div className="flex items-center justify-between gap-space-xs">
          <div className="flex min-w-0 items-center gap-space-xs">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-secondary-container text-on-secondary-container">
              <Icon name="add_circle" size={20} />
            </div>
            <div className="flex min-w-0 flex-col">
              <h3 className="text-headline-md leading-tight font-semibold text-primary">
                Upload New Survey
              </h3>
              <span className="text-label-ui text-on-surface-variant">Upload X, Y, Z survey points</span>
            </div>
          </div>
          <span className="shrink-0 rounded-xs bg-surface-container-high px-space-xs py-space-2xs font-mono text-label-mono-sm text-primary">
            {badge}
          </span>
        </div>

        <Field
          label="Survey Type Definition"
          error={errors.kind}
          hint="The initial topo is the baseline; progress surveys are compared against it."
        >
          <SegmentedControl
            name="surveyKind"
            ariaLabel="Survey type"
            value={kind}
            options={SURVEY_KIND_OPTIONS}
            onChange={(value) => {
              setKindChoice(value)
              clearError('kind')
            }}
          />
        </Field>

        <Field label="Survey Acquisition Date" htmlFor="survey-date" error={errors.surveyed_on}>
          <div className="relative">
            <Icon
              name="calendar_today"
              size={18}
              className="pointer-events-none absolute top-1/2 left-space-sm -translate-y-1/2 text-on-surface-variant"
            />
            <input
              id="survey-date"
              type="date"
              value={surveyedOn}
              onChange={(e) => {
                setSurveyedOn(e.target.value)
                clearError('surveyed_on')
              }}
              className={controlClass(
                Boolean(errors.surveyed_on),
                'h-9 pr-space-sm pl-9 font-mono text-label-mono-md text-primary',
              )}
            />
          </div>
        </Field>

        <Field
          label="Point File Ingestion"
          error={errors.file}
          aside={<span className="font-mono text-label-mono-sm text-on-surface-variant">CSV</span>}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt,text/csv,text/plain"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              pickFile(e.dataTransfer.files?.[0])
            }}
            className={cn(
              'flex flex-col items-center justify-center gap-space-xs rounded-lg p-space-lg text-center transition-all',
              dragging ? 'bg-surface-container-highest' : 'bg-surface-container-low hover:bg-surface-container',
              errors.file && 'ring-1 ring-error',
            )}
          >
            <div className="mb-space-2xs flex h-12 w-12 items-center justify-center rounded-xl bg-surface-container-high text-secondary">
              <Icon name="upload_file" size={28} />
            </div>
            <p className="text-headline-md font-semibold text-primary">Drop CSV survey point file here</p>
            <p className="max-w-70 text-body-sm text-on-surface-variant">
              or browse files. First row must be a header:{' '}
              <code className="rounded-xs bg-surface-container-highest px-space-2xs py-space-2xs font-mono text-label-mono-sm text-primary">
                x, y, z
              </code>{' '}
              or{' '}
              <code className="rounded-xs bg-surface-container-highest px-space-2xs py-space-2xs font-mono text-label-mono-sm text-primary">
                easting, northing, elevation
              </code>
              . Comma, semicolon or tab separated.
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-space-xs flex items-center gap-space-2xs rounded-sm bg-primary px-space-md py-space-xs text-body-md font-semibold text-on-primary transition-colors hover:bg-primary-container"
            >
              <Icon name="folder_open" size={16} />
              <span>Browse Device</span>
            </button>
          </div>
        </Field>

        {file && (
          <div className="flex flex-col gap-space-xs rounded-sm bg-surface-container-low p-space-sm">
            <div className="flex items-center justify-between gap-space-xs">
              <div className="flex min-w-0 items-center gap-space-xs">
                <Icon name="table_chart" size={18} className="shrink-0 text-on-tertiary-container" />
                <span className="truncate font-mono text-label-mono-sm font-semibold text-primary">
                  {file.name}
                </span>
                <span className="shrink-0 font-mono text-label-mono-sm text-on-surface-variant">
                  ({formatFileSize(file.size)})
                </span>
              </div>
              {!upload.isPending && (
                <button
                  type="button"
                  aria-label="Remove selected file"
                  onClick={resetForm}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-xs text-on-surface-variant hover:bg-surface-container"
                >
                  <Icon name="close" size={16} />
                </button>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div
                className={cn(
                  'h-full rounded-full bg-secondary-container',
                  upload.isPending ? 'w-full animate-pulse' : 'w-0',
                )}
              />
            </div>
            <span className="text-label-ui text-on-surface-variant">
              {upload.isPending
                ? 'Uploading and validating every row…'
                : 'Ready. The whole file is rejected if any row is invalid.'}
            </span>
          </div>
        )}

        {uploaded && (
          <div
            role="status"
            className="flex items-center gap-space-xs rounded-sm bg-tertiary-fixed p-space-sm text-on-tertiary-fixed"
          >
            <Icon name="done_all" size={16} className="shrink-0" />
            <span className="text-body-sm font-semibold">
              {formatSurveyCode(uploaded.id)} uploaded:{' '}
              {formatNumber(uploaded.point_count, { decimals: 0 })} points.
            </span>
          </div>
        )}

        {upload.isError && !hasKnownFieldError && (
          <p role="alert" className="text-body-sm text-error">
            {getErrorMessage(upload.error)}
          </p>
        )}

        <div className="flex items-center gap-space-sm pt-space-xs">
          <button
            type="submit"
            disabled={upload.isPending}
            className="flex flex-1 items-center justify-center gap-space-xs rounded-sm bg-secondary-container py-space-xs text-body-md font-semibold text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95 disabled:opacity-60"
          >
            <Icon
              name={upload.isPending ? 'progress_activity' : 'cloud_upload'}
              size={18}
              className={upload.isPending ? 'animate-spin' : undefined}
            />
            <span>{upload.isPending ? 'Uploading…' : 'Upload Survey'}</span>
          </button>
          <button
            type="button"
            onClick={resetForm}
            disabled={upload.isPending}
            className="rounded-sm bg-surface-container px-space-md py-space-xs text-body-md font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </form>
    </Card>
  )
}