import { Icon } from '@/components/ui'
import { ProjectSwitcher } from '@/features/projects'
import BreadcrumbBar from './BreadcrumbBar'
import UserMenu from './UserMenu'

export default function Header({ onOpenMenu }) {
  return (
    <header className="pt-safe fixed top-0 z-50 w-full bg-surface/90 shadow-[0_1px_8px_rgba(20,43,74,0.06)] backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-2xl flex-col justify-center gap-space-2xs px-margin">
        <div className="flex items-center justify-between gap-space-sm">
          <div className="flex min-w-0 items-center gap-space-sm">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={onOpenMenu}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-on-surface transition-colors hover:bg-surface-container"
            >
              <Icon name="menu" size={22} />
            </button>
            <div className="flex min-w-0 flex-col">
              <span className="text-label-ui leading-none tracking-wider text-on-surface-variant uppercase">
                EVMS Field Ops
              </span>
              <ProjectSwitcher />
            </div>
          </div>
          <div className="flex items-center gap-space-xs">
            <button
              type="button"
              aria-label="Quick status"
              className="flex h-11 w-11 items-center justify-center rounded-sm text-on-surface-variant transition-colors hover:bg-surface-container"
            >
              <Icon name="tune" size={20} />
            </button>
            <UserMenu />
          </div>
        </div>
        <BreadcrumbBar />
      </div>
    </header>
  )
}
