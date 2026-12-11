import { useRef, useState } from 'react'
import { Icon } from '@/components/ui'
import { useClickOutside } from '@/hooks/useClickOutside'

export default function UserMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, () => setOpen(false), open)

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="User menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary"
      >
        <Icon name="person" size={18} className="text-on-primary" />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-50 mt-space-xs w-56 rounded-lg border border-outline-variant bg-surface-container-lowest p-space-md shadow-[0_4px_12px_-2px_rgba(20,43,74,0.08),0_2px_4px_-1px_rgba(20,43,74,0.04)]">
          <p className="text-body-md font-semibold text-on-surface">Account</p>
          <p className="text-body-sm text-on-surface-variant">
            Sign-in is not part of the backend API yet.
          </p>
        </div>
      )}
    </div>
  )
}
