import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getSurveyPoints, listSurveys, surveyKeys } from '../api/surveysApi'

export function useSurveys(projectId, params = { limit: 200 }) {
  return useQuery({
    queryKey: surveyKeys.list(projectId, params),
    queryFn: ({ signal }) => listSurveys(projectId, params, signal),
    enabled: projectId != null,
  })
}

export function useSurveyPoints(projectId, surveyId, { limit, offset }) {
  const params = { limit, offset }
  return useQuery({
    queryKey: surveyKeys.points(projectId, surveyId, params),
    queryFn: ({ signal }) => getSurveyPoints(projectId, surveyId, params, signal),
    enabled: projectId != null && surveyId != null,
    placeholderData: keepPreviousData, // keep the old page visible while the next one loads
  })
}