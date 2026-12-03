export { LEGAL_DOCS, type LegalDoc, legalPath } from './docs'
export { LegalLinks } from './LegalLinks'
export const loadLegalPage = () => import('./LegalPage') // own chunk: page and long texts load on visit
