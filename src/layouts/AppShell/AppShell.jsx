import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'
import Header from './Header'
import NavDrawer from './NavDrawer'

export default function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Header onOpenMenu={() => setDrawerOpen(true)} />
      <NavDrawer open={drawerOpen} onClose={closeDrawer} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-margin pt-[calc(5rem+env(safe-area-inset-top,0px)+0.75rem)] pb-[calc(4rem+env(safe-area-inset-bottom,0px)+1rem)]">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
