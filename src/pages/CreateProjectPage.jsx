import { Navigate } from 'react-router-dom'
import { PATHS } from '@/config/paths'

export default function CreateProjectPage() {
  return <Navigate to={`${PATHS.projects}?new=1`} replace />
}