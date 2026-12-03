import 'i18next'
import type { defaultNS, resources } from './index'
import type { ruLegalTexts } from './ru-legal'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS
    resources: { translation: (typeof resources)['ru']['translation'] & typeof ruLegalTexts }
  }
}
