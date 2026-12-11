import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveBlob } from '@/lib/download'
import { downloadReport, generateReport, reportKeys } from '../api/reportsApi'

// Generates a report for a completed computation, then downloads it.
export function useExportReport(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ computationId, format = 'pdf', title }) => {
      const report = await generateReport(projectId, { computationId, format, title })
      const blob = await downloadReport(projectId, report.id)
      saveBlob(blob, report.filename)
      return report
    },
    // Refresh the list even if the download step fails: the report itself was created.
    onSettled: () => queryClient.invalidateQueries({ queryKey: reportKeys.all(projectId) }),
  })
}

// Downloads an existing report. Read `variables` to know which one is in flight.
export function useDownloadReport(projectId) {
  return useMutation({
    mutationFn: async ({ id, filename }) => {
      const blob = await downloadReport(projectId, id)
      saveBlob(blob, filename)
      return id
    },
  })
}