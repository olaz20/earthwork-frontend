import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteSurvey, surveyKeys, uploadSurvey } from '../api/surveysApi'

// Surveys feed the dashboard's progress numbers, so refresh those too.
function invalidateSurveyData(queryClient, projectId) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: surveyKeys.all(projectId) }),
    queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'progress'] }),
  ])
}

export function useUploadSurvey(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (variables) => uploadSurvey(projectId, variables),
    onSuccess: () => invalidateSurveyData(queryClient, projectId),
  })
}

export function useDeleteSurvey(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (surveyId) => deleteSurvey(projectId, surveyId),
    onSuccess: (_data, surveyId) => {
      queryClient.removeQueries({ queryKey: [...surveyKeys.all(projectId), surveyId] })
      return invalidateSurveyData(queryClient, projectId)
    },
  })
}