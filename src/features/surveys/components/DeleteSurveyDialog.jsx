import { BottomSheet, Icon } from '@/components/ui'
import { getErrorMessage } from '@/lib/apiClient'
import { formatNumber } from '@/lib/formatters'
import { useDeleteSurvey } from '../hooks/useSurveyMutations'
import { formatSurveyCode } from '../utils'

function DeleteBody({ projectId, survey, onClose }) {
  const deleteMutation = useDeleteSurvey(projectId)

  return (
    <div className="flex flex-col gap-space-sm px-space-md py-space-xs">
      <p className="text-body-md text-on-surface">
        This permanently deletes <strong>{formatSurveyCode(survey.id)}</strong>
        {survey.source_filename ? ` (${survey.source_filename})` : ''} and its{' '}
        {formatNumber(survey.point_count, { decimals: 0 })} points. A survey that a computation uses
        cannot be deleted.
      </p>

      {deleteMutation.isError && (
        <p role="alert" className="rounded-sm bg-error-container p-space-xs text-body-sm text-on-error-container">
          {getErrorMessage(deleteMutation.error)}
        </p>
      )}

      <div className="flex items-center justify-end gap-space-xs pt-space-xs pb-space-sm">
        <button
          type="button"
          onClick={onClose}
          className="h-9 rounded-sm bg-surface-container px-space-md text-body-md font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate(survey.id, { onSuccess: onClose })}
          className="flex h-9 items-center gap-space-2xs rounded-sm bg-error px-space-md text-body-md font-semibold text-on-error shadow-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
        >
          <Icon
            name={deleteMutation.isPending ? 'progress_activity' : 'delete'}
            size={18}
            className={deleteMutation.isPending ? 'animate-spin' : undefined}
          />
          <span>Delete Survey</span>
        </button>
      </div>
    </div>
  )
}

// `survey` is the survey to delete, or null when closed.
export default function DeleteSurveyDialog({ projectId, survey, onClose }) {
  return (
    <BottomSheet
      open={survey !== null}
      onClose={onClose}
      tone="danger"
      icon="delete"
      title="Delete survey?"
      subtitle={survey ? formatSurveyCode(survey.id) : undefined}
    >
      {survey && <DeleteBody projectId={projectId} survey={survey} onClose={onClose} />}
    </BottomSheet>
  )
}