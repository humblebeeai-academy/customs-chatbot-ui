/** Build-time settings. Every VITE_ value ships to the browser, so never put secrets here. */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  useMocks: import.meta.env.VITE_USE_MOCKS === 'true',
  sealPublicKey: import.meta.env.VITE_SEAL_PUBLIC_KEY || null, // the API's public key; set: every request is sealed (shared/api/seal.ts)
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || null, // shown on legal pages; set by the operator
} as const
