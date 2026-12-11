export const env = {
  // Empty in dev -> relative URLs, handled by the Vite proxy. Set to the full origin in production.
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
  apiPrefix: '/api/v1',
  isDev: import.meta.env.DEV,
}
