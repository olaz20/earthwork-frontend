import { Navigate } from 'react-router-dom'
import { PATHS } from '@/config/paths'

// Report generation is a sheet on the Reports page.
export default function GenerateReportPage() {
  return <Navigate to={`${PATHS.reports}?new=1`} replace />
}