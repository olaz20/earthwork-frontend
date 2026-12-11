import { useRef, useState } from 'react'
import { Icon, Skeleton } from '@/components/ui'
import { useClickOutside } from '@/hooks/useClickOutside'
import { cn } from '@/lib/cn'
import { useActiveProject } from '../hooks/useActiveProject'

export default function ProjectSwitcher() {
  const { projects, project, setProjectId, isLoading } = useActiveProject()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, () => setOpen(false), open)

  if (isLoading) return <Skeleton className="mt-space-2xs h-5 w-32" />

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={projects.length === 0}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-space-2xs"
      >
        <span className="max-w-42.5 truncate text-headline-md font-semibold text-primary">
          {project?.name ?? 'No project'}
        </span>
        <Icon name="arrow_drop_down" size={18} className="text-secondary" />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-50 mt-space-xs max-h-72 w-64 overflow-auto rounded-lg border border-outline-variant bg-surface-container-lowest p-space-xs shadow-[0_4px_12px_-2px_rgba(20,43,74,0.08),0_2px_4px_-1px_rgba(20,43,74,0.04)]"
        >
          {projects.map((p) => {
            const selected = p.id === project?.id
            return (
              <li key={p.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setProjectId(p.id)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full flex-col rounded-sm px-space-sm py-space-xs text-left hover:bg-surface-container-low',
                    selected && 'bg-surface-container',
                  )}
                >
                  <span className="truncate text-body-md font-semibold text-on-surface">{p.name}</span>
                  <span className="font-mono text-label-mono-sm text-on-surface-variant">{p.crs}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
