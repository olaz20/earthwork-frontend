import { createBrowserRouter } from 'react-router-dom'
import RootErrorBoundary from '@/app/errors/RootErrorBoundary'
import AppShell from '@/layouts/AppShell/AppShell'
import ProjectLayout from '@/layouts/ProjectLayout'
import CreateProjectPage from '@/pages/CreateProjectPage'
import DashboardPage from '@/pages/DashboardPage'
import GenerateReportPage from '@/pages/GenerateReportPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProjectsPage from '@/pages/ProjectsPage'
import ReportsPage from '@/pages/ReportsPage'
import SurveysPage from '@/pages/SurveysPage'
import VolumePage from '@/pages/VolumePage'

// `handle.title` feeds the breadcrumb bar in the header.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RootErrorBoundary />,
    children: [
      // Works without a selected project
      { path: 'projects', element: <ProjectsPage />, handle: { title: 'Projects' } },
      { path: 'projects/new', element: <CreateProjectPage />, handle: { title: 'New Project' } },

      // Needs a selected project (ProjectLayout guards this)
      {
        element: <ProjectLayout />,
        children: [
          { index: true, element: <DashboardPage />, handle: { title: 'Dashboard' } },
          { path: 'surveys', element: <SurveysPage />, handle: { title: 'Surveys' } },
          { path: 'volume', element: <VolumePage />, handle: { title: 'Volume' } },
          { path: 'reports', element: <ReportsPage />, handle: { title: 'Reports' } },
          { path: 'reports/new', element: <GenerateReportPage />, handle: { title: 'Generate Report' } },
        ],
      },

      { path: '*', element: <NotFoundPage />, handle: { title: 'Not Found' } },
    ],
  },
])
