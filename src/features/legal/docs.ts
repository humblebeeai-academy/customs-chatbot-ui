export const LEGAL_DOCS = ['disclaimer', 'privacy', 'terms'] as const
export type LegalDoc = (typeof LEGAL_DOCS)[number]

/** Date of the current wording; bump it with every text change (the terms promise this). */
export const LEGAL_UPDATED = '2026-12-04'

export const legalPath = (doc: LegalDoc) => `/legal/${doc}`
