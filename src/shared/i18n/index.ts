import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { ru } from './ru'

export const defaultNS = 'translation'
export const resources = { ru: { translation: ru } } as const

// ponytail: Russian only (PRD v1); adding uz means one more locale file and a switcher
void i18n.use(initReactI18next).init({
  resources,
  lng: 'ru',
  fallbackLng: 'ru',
  interpolation: { escapeValue: false }, // React escapes output
  returnNull: false,
})

export { i18n }
