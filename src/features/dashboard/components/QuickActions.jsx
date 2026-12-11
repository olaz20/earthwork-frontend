import { Link } from 'react-router-dom'
import { Icon } from '@/components/ui'
import { PATHS } from '@/config/paths'
import { cn } from '@/lib/cn'

const ACTIONS = [
  { key: 'import', kicker: 'Import', label: 'Upload Survey', icon: 'upload_file', to: PATHS.surveys },
  {
    key: 'boundary',
    kicker: 'CAD Boundary',
    label: 'Create Limit',
    icon: 'crop_square',
    to: `${PATHS.surveys}?boundary=1`,
  },
  { key: 'compute', kicker: 'Compute', label: 'Run Volume', icon: 'play_arrow', to: PATHS.volume, primary: true },
  { key: 'export', kicker: 'Export', label: 'Gen Report', icon: 'assignment', to: PATHS.generateReport },
]

export default function QuickActions() {
  return (
    <section aria-label="Quick actions" className="grid grid-cols-2 gap-space-xs">
      {ACTIONS.map(({ key, kicker, label, icon, to, primary }) => (
        <Link
          key={key}
          to={to}
          className={cn(
            'group flex items-center gap-space-xs rounded-sm p-space-sm text-left shadow-sm transition-colors',
            primary
              ? 'bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-on-secondary'
              : 'bg-surface-container-lowest hover:bg-surface-container-low',
          )}
        >
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-md transition-colors',
              primary
                ? 'bg-on-secondary-container/20'
                : 'bg-surface-container text-primary group-hover:bg-primary group-hover:text-on-primary',
            )}
          >
            <Icon name={icon} size={20} />
          </div>
          <div className="flex min-w-0 flex-col">
            <span
              className={cn(
                'text-label-ui leading-none font-semibold uppercase',
                primary ? 'opacity-90' : 'text-on-surface-variant',
              )}
            >
              {kicker}
            </span>
            <span className={cn('truncate text-body-md font-semibold', !primary && 'text-on-surface')}>
              {label}
            </span>
          </div>
        </Link>
      ))}
    </section>
  )
}
