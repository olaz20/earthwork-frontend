import { NavLink } from 'react-router-dom'
import { Icon } from '@/components/ui'
import { NAV_ITEMS } from '@/config/navigation'
import { cn } from '@/lib/cn'

export default function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed bottom-0 z-50 w-full bg-surface/95 shadow-[0_-2px_12px_rgba(20,43,74,0.06)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-2xl items-stretch justify-around px-space-xs">
        {NAV_ITEMS.map(({ key, label, icon, to, end }) => (
          <NavLink
            key={key}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex min-h-11 min-w-14 flex-1 flex-col items-center justify-center gap-space-2xs border-t-2 px-space-2xs transition-all',
                isActive
                  ? 'border-secondary bg-surface-container-low text-secondary'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface',
              )
            }
          >
            <Icon name={icon} size={22} />
            <span className="text-label-ui tracking-tight">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
