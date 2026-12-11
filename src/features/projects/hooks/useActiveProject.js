import { useContext } from 'react'
import { ActiveProjectContext } from '../components/ActiveProjectProvider'

export function useActiveProject() {
  const context = useContext(ActiveProjectContext)
  if (!context) throw new Error('useActiveProject must be used inside <ActiveProjectProvider>')
  return context
}
