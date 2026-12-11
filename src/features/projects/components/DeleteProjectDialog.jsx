import { BottomSheet, Icon } from '@/components/ui'
import { getErrorMessage } from '@/lib/apiClient'
import { useDeleteProject } from '../hooks/useProjectMutations'
import { useProject } from '../hooks/useProjects'

function DeleteBody({ project, onClose }) {
  const detail = useProject(project.id) // used only to show what will be lost
  const deleteMutation = useDeleteProject()
  const counts = detail.data?.counts

  return (
    <div className="flex flex-col gap-space-sm px-space-md py-space-xs">
      <p className="text-body-md text-on-surface">
        This permanently deletes <strong>{project.name}</strong> and everything under it: surveys,
        boundaries, computations and reports. This cannot be undone.
      </p>

      {counts && (
        <p className="rounded-sm bg-error-container p-space-xs font-mono text-label-mono-sm text-on-error-container">
          {counts.surveys} surveys · {counts.boundaries} boundaries · {counts.computations} computations
        </p>
      )}

      {deleteMutation.isError && (
        <p role="alert" className="text-body-sm text-error">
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
          onClick={() => deleteMutation.mutate(project.id, { onSuccess: onClose })}
          className="flex h-9 items-center gap-space-2xs rounded-sm bg-error px-space-md text-body-md font-semibold text-on-error shadow-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
        >
          <Icon
            name={deleteMutation.isPending ? 'progress_activity' : 'delete'}
            size={18}
            className={deleteMutation.isPending ? 'animate-spin' : undefined}
          />
          <span>Delete Project</span>
        </button>
      </div>
    </div>
  )
}

// `project` is the project to delete, or null when the dialog is closed.
export default function DeleteProjectDialog({ project, onClose }) {
  return (
    <BottomSheet
      open={project !== null}
      onClose={onClose}
      tone="danger"
      icon="delete"
      title="Delete project?"
      subtitle={project?.name}
    >
      {project && <DeleteBody project={project} onClose={onClose} />}
    </BottomSheet>
  )
}