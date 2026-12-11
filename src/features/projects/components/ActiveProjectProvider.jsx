import { createContext, useCallback, useMemo, useState } from 'react'
import { useProjects } from '../hooks/useProjects'

export const ActiveProjectContext = createContext(null)

const STORAGE_KEY = 'evms.activeProjectId'

function readStoredId() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? Number(raw) : null
  } catch {
    return null
  }
}

// Holds "which project am I working in" for the whole app. Every project-scoped call needs this id.
export default function ActiveProjectProvider({ children }) {
  const projectsQuery = useProjects()
  const [storedId, setStoredId] = useState(readStoredId)

  const projects = projectsQuery.data ?? []

  // Use the stored project if it still exists, otherwise the newest one (API lists oldest first).
  const projectId = useMemo(() => {
    if (projects.length === 0) return null
    if (projects.some((p) => p.id === storedId)) return storedId
    return projects[projects.length - 1].id
  }, [projects, storedId])

  const project = useMemo(() => projects.find((p) => p.id === projectId) ?? null, [projects, projectId])

  const setProjectId = useCallback((id) => {
    setStoredId(id)
    try {
      window.localStorage.setItem(STORAGE_KEY, String(id))
    } catch {
      // storage unavailable: selection only lasts for this session
    }
  }, [])

  const value = useMemo(
    () => ({
      projects,
      projectId,
      project,
      setProjectId,
      isLoading: projectsQuery.isLoading,
      isError: projectsQuery.isError,
      error: projectsQuery.error,
      refetch: projectsQuery.refetch,
    }),
    [projects, projectId, project, setProjectId, projectsQuery],
  )

  return <ActiveProjectContext.Provider value={value}>{children}</ActiveProjectContext.Provider>
}
