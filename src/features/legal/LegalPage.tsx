import { useTranslation } from 'react-i18next'
import { env } from '@/shared/config/env'
import { i18n } from '@/shared/i18n'
import { ruLegalTexts } from '@/shared/i18n/ru-legal'
import { Brand } from '@/shared/ui/brand'
import { formatDate } from '@/shared/lib/format-date'
import { LEGAL_UPDATED, type LegalDoc } from './docs'
import { LegalLinks } from './LegalLinks'

i18n.addResourceBundle('ru', 'translation', ruLegalTexts, true, false) // deep merge into the titles from ru.ts

/** Public page: readable signed in or out. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const { t } = useTranslation()
  const title = t(`legal.docs.${doc}.title`)
  const sections = t(`legal.docs.${doc}.sections`, { returnObjects: true })
  return (
    <div className="bg-background min-h-dvh">
      <title>{`${title} · ${t('app.name')}`}</title>
      <header className="mx-auto max-w-2xl px-6 pt-6">
        <Brand />
      </header>
      <main id="main" className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          {t('legal.updated', { date: formatDate(LEGAL_UPDATED) })}
        </p>
        {sections.map((s) => (
          <section key={s.heading} className="mt-8">
            <h2 className="text-lg font-semibold tracking-tight">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p} className="mt-3 leading-7 text-pretty">
                {p}
              </p>
            ))}
          </section>
        ))}
        {env.contactEmail && (
          <p className="mt-10 text-sm">
            {t('legal.contact')}{' '}
            <a href={`mailto:${env.contactEmail}`} className="text-brand underline-offset-4 hover:underline">
              {env.contactEmail}
            </a>
          </p>
        )}
      </main>
      <footer className="mx-auto max-w-2xl border-t px-6 py-6">
        <LegalLinks />
      </footer>
    </div>
  )
}
