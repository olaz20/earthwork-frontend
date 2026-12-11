// Backend limit for the optional report title
export const TITLE_MAX = 150

// Backend ReportFormat enum: pdf | xlsx
export const REPORT_FORMAT_OPTIONS = [
  { value: 'pdf', label: 'PDF', sub: 'Document' },
  { value: 'xlsx', label: 'XLSX', sub: 'Spreadsheet' },
]

export const REPORTS_PAGE_SIZE = 5