import { PATHS } from './paths'

export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard', to: PATHS.dashboard, end: true },
  { key: 'projects', label: 'Projects', icon: 'folder_shared', to: PATHS.projects },
  { key: 'surveys', label: 'Surveys', icon: 'polyline', to: PATHS.surveys },
  { key: 'volume', label: 'Volume', icon: 'calculate', to: PATHS.volume },
  { key: 'reports', label: 'Reports', icon: 'summarize', to: PATHS.reports },
]
