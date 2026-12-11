import { useState } from 'react'
import { Field, SegmentedControl, controlClass } from '@/components/forms'
import { BottomSheet, Icon } from '@/components/ui'
import { CRS_OPTIONS, CUSTOM_CRS, DEFAULT_CRS, getCrsOption } from '@/constants/crs'
import { DEFAULT_UNIT, UNIT_OPTIONS } from '@/constants/units'
import { getErrorMessage } from '@/lib/apiClient'
import { useActiveProject } from '../hooks/useActiveProject'
import { useCreateProject, useUpdateProject } from '../hooks/useProjectMutations'
import {
  DESCRIPTION_MAX,
  NAME_MAX,
  normalizeCrs,
  toCreatePayload,
  toUpdatePayload,
  validateProjectForm,
} from '../schemas/projectSchema'

function ProjectForm({ project, onClose }) {
  const isEdit = Boolean(project)
  const { setProjectId } = useActiveProject()
  const createMutation = useCreateProject()
  const updateMutation = useUpdateProject()
  const mutation = isEdit ? updateMutation : createMutation

  const [values, setValues] = useState(() => ({
    name: project?.name ?? '',
    description: project?.description ?? '',
    crs: project?.crs ?? DEFAULT_CRS,
    unit: project?.unit ?? DEFAULT_UNIT,
  }))
  const [clientErrors, setClientErrors] = useState({})

  // Backend 422 errors are mapped to fields (see lib/apiClient.js); client errors win.
  const serverErrors = mutation.error?.fieldErrors ?? {}
  const errors = { ...serverErrors, ...clientErrors }
  const hasServerFieldErrors = Object.keys(serverErrors).length > 0

  const knownCrs = getCrsOption(values.crs)
  const crsSelectValue = knownCrs ? values.crs : CUSTOM_CRS

  const geometryChanged =
    isEdit && (normalizeCrs(values.crs) !== (project.crs ?? '') || values.unit !== project.unit)

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }))
    setClientErrors((prev) => {
      const next = { ...prev }
      delete next[field]
      return next
    })
    if (mutation.isError) mutation.reset()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const found = validateProjectForm(values)
    setClientErrors(found)
    if (Object.keys(found).length > 0) return

    if (isEdit) {
      const body = toUpdatePayload(values, project)
      if (Object.keys(body).length === 0) {
        onClose()
        return
      }
      updateMutation.mutate({ id: project.id, body }, { onSuccess: onClose })
    } else {
      createMutation.mutate(toCreatePayload(values), {
        onSuccess: (created) => {
          setProjectId(created.id) // work in the new project straight away
          onClose()
        },
      })
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-space-sm px-space-md py-space-xs">
      <Field label="Project Name" required htmlFor="project-name" error={errors.name}>
        <input
          id="project-name"
          name="name"
          type="text"
          value={values.name}
          maxLength={NAME_MAX + 20}
          onChange={(e) => setField('name', e.target.value)}
          className={controlClass(Boolean(errors.name), 'h-9 px-space-sm text-body-md')}
        />
      </Field>

      <Field label="Description" htmlFor="project-description" error={errors.description}>
        <textarea
          id="project-description"
          name="description"
          rows={2}
          value={values.description}
          maxLength={DESCRIPTION_MAX + 50}
          onChange={(e) => setField('description', e.target.value)}
          className={controlClass(Boolean(errors.description), 'resize-none p-space-sm text-body-md')}
        />
      </Field>

      <Field
        label="Coordinate Reference System (CRS)"
        required
        htmlFor="project-crs"
        error={errors.crs}
        aside={
          knownCrs?.zone && (
            <span className="font-mono text-label-mono-sm font-medium text-secondary">{knownCrs.zone}</span>
          )
        }
      >
        <div className="relative flex items-center">
          <select
            id="project-crs"
            value={crsSelectValue}
            onChange={(e) => setField('crs', e.target.value === CUSTOM_CRS ? '' : e.target.value)}
            className={controlClass(
              Boolean(errors.crs),
              'h-9 truncate appearance-none pr-8 pl-space-sm font-mono text-label-mono-sm',
            )}
          >
            {CRS_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {option.code} - {option.name}
              </option>
            ))}
            <option value={CUSTOM_CRS}>Other EPSG code…</option>
          </select>
          <Icon
            name="expand_more"
            size={18}
            className="pointer-events-none absolute right-space-xs text-on-surface-variant"
          />
        </div>
        {crsSelectValue === CUSTOM_CRS && (
          <input
            type="text"
            aria-label="Custom EPSG code"
            placeholder="EPSG:32631"
            value={values.crs}
            onChange={(e) => setField('crs', e.target.value)}
            className={controlClass(
              Boolean(errors.crs),
              'h-9 px-space-sm font-mono text-label-mono-sm',
            )}
          />
        )}
      </Field>

      <Field label="Measurement Unit" required error={errors.unit}>
        <SegmentedControl
          name="measurementUnit"
          ariaLabel="Measurement unit"
          value={values.unit}
          options={UNIT_OPTIONS}
          onChange={(value) => setField('unit', value)}
        />
      </Field>

      <div className="mt-space-2xs flex items-start gap-space-xs rounded-sm bg-surface-container p-space-xs">
        <Icon name="verified_user" size={16} className="mt-0.5 shrink-0 text-secondary" />
        <p className="text-body-sm leading-tight text-on-surface-variant">
          Upload survey and boundary coordinates in the selected CRS and unit. Areas and volumes are
          reported in that unit.
        </p>
      </div>

      {geometryChanged && (
        <div
          role="alert"
          className="flex items-start gap-space-xs rounded-sm bg-secondary-fixed p-space-xs text-on-secondary-fixed"
        >
          <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
          <p className="text-body-sm leading-tight">
            Existing surveys, boundaries and computations were made with the old CRS/unit. Check they
            still match before saving.
          </p>
        </div>
      )}

      {mutation.isError && !hasServerFieldErrors && (
        <p role="alert" className="text-body-sm text-error">
          {getErrorMessage(mutation.error)}
        </p>
      )}

      <div className="mt-space-2xs flex items-center justify-end gap-space-xs pt-space-xs pb-space-sm">
        <button
          type="button"
          onClick={onClose}
          className="h-9 rounded-sm bg-surface-container px-space-md text-body-md font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="flex h-9 items-center gap-space-2xs rounded-sm bg-secondary-container px-space-md text-body-md font-semibold text-on-secondary-container shadow-sm transition-all hover:bg-secondary hover:text-on-secondary active:scale-95 disabled:opacity-60"
        >
          <Icon
            name={mutation.isPending ? 'progress_activity' : 'check'}
            size={18}
            className={mutation.isPending ? 'animate-spin' : undefined}
          />
          <span>{isEdit ? 'Save Changes' : 'Create Project'}</span>
        </button>
      </div>
    </form>
  )
}

// Used for both "create" (project = null) and "edit". The form mounts fresh every time the sheet opens.
export default function ProjectFormSheet({ open, project, onClose }) {
  const isEdit = Boolean(project)
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      icon={isEdit ? 'edit' : 'domain_add'}
      title={isEdit ? 'Edit Project' : 'Create New Project'}
      subtitle={isEdit ? 'Update name, CRS & unit' : 'Configure earthwork bounds & volume unit'}
    >
      <ProjectForm project={project} onClose={onClose} />
    </BottomSheet>
  )
}