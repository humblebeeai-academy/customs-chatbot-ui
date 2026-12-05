import { AlertCircle, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import { type LegalDoc, legalPath } from '@/features/legal'
import { richText } from '@/shared/lib/rich-text'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Brand } from '@/shared/ui/brand'
import { EmailSignIn } from './components/EmailSignIn'
import { GoogleButton } from './components/GoogleButton'

const legalLink = (doc: LegalDoc) => (text: string) => (
  <Link to={legalPath(doc)} className="text-foreground underline underline-offset-4">
    {text}
  </Link>
)

/** Landing and sign-in in one screen: what it does on the left, how to get in on the right. */
export function SignInPage() {
  const { t } = useTranslation()
  const benefits = t('auth.benefits', { returnObjects: true })
  // The backend sends a failed Google sign-in back here as ?error=google or ?error=google_off
  const error = useSearchParams()[0].get('error')
  const googleError = error === 'google' || error === 'google_off' ? error : null
  return (
    <main id="main" className="bg-background grid min-h-dvh lg:grid-cols-2">
      <section className="bg-sidebar flex flex-col justify-between gap-10 border-b p-6 sm:p-10 lg:border-r lg:border-b-0">
        <Brand />
        <div className="max-w-lg">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {t('app.tagline')}
          </h1>
          <ul className="mt-8 space-y-4">
            {benefits.map((b) => (
              <li key={b} className="flex gap-3">
                <Check aria-hidden className="text-brand mt-0.5 size-5 shrink-0" />
                <span className="text-pretty">{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-muted-foreground max-w-lg text-xs">
          {t('app.disclaimer')}{' '}
          <Link to={legalPath('disclaimer')} className="text-foreground underline underline-offset-4">
            {t('app.disclaimerMore')}
          </Link>
        </p>
      </section>
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight">{t('auth.title')}</h2>
          <p className="text-muted-foreground mt-1.5 text-sm">{t('auth.subtitle')}</p>
          <div className="mt-8 grid gap-6">
            {googleError && (
              <Alert variant="destructive">
                <AlertCircle aria-hidden />
                <AlertDescription>{t(`auth.errors.${googleError}`)}</AlertDescription>
              </Alert>
            )}
            <GoogleButton />
            <div className="text-muted-foreground flex items-center gap-3 text-xs">
              <span className="bg-border h-px flex-1" />
              {t('auth.or')}
              <span className="bg-border h-px flex-1" />
            </div>
            <EmailSignIn />
          </div>
          <p className="text-muted-foreground mt-8 text-xs text-pretty">
            {richText(t('auth.terms'), { terms: legalLink('terms'), privacy: legalLink('privacy') })}
          </p>
        </div>
      </section>
    </main>
  )
}
