import { useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { Icon } from '@/components/ui'
import { NAV_ITEMS } from '@/config/navigation'
import { cn } from '@/lib/cn'

export default function NavDrawer({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[60]">
      {/* Level 3 backdrop veil from DESIGN.md */}
      <div className="absolute inset-0 bg-primary-container/40" onClick={onClose} aria-hidden="true" />
      <nav
        aria-label="Main navigation"
        className="pt-safe absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-primary-container text-on-primary shadow-[0_20px_25px_-5px_rgba(20,43,74,0.16),0_8px_10px_-6px_rgba(20,43,74,0.08)]"
      >
        <div className="flex h-14 items-center justify-between px-margin">
          <span className="text-headline-md font-semibold">EVMS Field Ops</span>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-sm hover:bg-nav-active"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <ul className="flex flex-col gap-space-2xs px-space-sm">
          {NAV_ITEMS.map(({ key, label, icon, to, end }) => (
            <li key={key}>
              <NavLink
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center gap-space-sm rounded-sm border-l-2 px-space-md text-body-md',
                    isActive
                      ? 'border-secondary-container bg-nav-active font-semibold'
                      : 'border-transparent hover:bg-nav-active',
                  )
                }
              >
                <Icon name={icon} size={20} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
