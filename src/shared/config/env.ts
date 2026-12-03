/** Build-time settings. Every VITE_ value ships to the browser, so never put secrets here. */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
} as const
