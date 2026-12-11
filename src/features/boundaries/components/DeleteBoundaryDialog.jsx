import { BottomSheet, Icon } from '@/components/ui'
import { getErrorMessage } from '@/lib/apiClient'
import { BOUNDARY_KIND_LABEL } from '../constants'
import { useDeleteBoundary } from '../hooks/useBoundaryMutations'
import { formatBoundaryCode } from '../utils'

function DeleteBody({ projectId, boundary, onClose }) {
  const deleteMutation = useDeleteBoundary(projectId)

  return (
    <div className="flex flex-col gap-space-sm px-space-md py-space-xs">
      <p className="text-body-md text-on-surface">
        This permanently deletes <strong>{formatBoundaryCode(boundary.id)}</strong> (
        {BOUNDARY_KIND_LABEL[boundary.kind] ?? boundary.kind}, {boundary.vertex_count} vertices). This
        cannot be undone.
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
          onClick={() => deleteMutation.mutate(boundary.id, { onSuccess: onClose })}
          className="flex h-9 items-center gap-space-2xs rounded-sm bg-error px-space-md text-body-md font-semibold text-on-error shadow-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
        >
          <Icon
            name={deleteMutation.isPending ? 'progress_activity' : 'delete'}
            size={18}
            className={deleteMutation.isPending ? 'animate-spin' : undefined}
          />
          <span>Delete Boundary</span>
        </button>
      </div>
    </div>
  )
}

// `boundary` is the one to delete, or null when closed.
export default function DeleteBoundaryDialog({ projectId, boundary, onClose }) {
  return (
    <BottomSheet
      open={boundary !== null}
      onClose={onClose}
      tone="danger"
      icon="delete"
      title="Delete boundary?"
      subtitle={boundary ? formatBoundaryCode(boundary.id) : undefined}
    >
      {boundary && <DeleteBody projectId={projectId} boundary={boundary} onClose={onClose} />}
    </BottomSheet>
  )
}