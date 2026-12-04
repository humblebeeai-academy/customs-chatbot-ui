import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { Brand } from '@/shared/ui/brand'
import type { FromState } from './guards'
import { ProfileForm } from './ProfileForm'

/** First step after the first sign-in: the name, before the key. */
export function WelcomePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const from = (useLocation().state as FromState)?.from ?? '/'

  return (
    <main id="main" className="bg-sidebar grid min-h-dvh place-items-center p-4">
      <div className="bg-background w-full max-w-md rounded-2xl border p-6 shadow-sm sm:p-8">
        <Brand />
        <span
          className="bg-brand-muted text-brand mt-8 grid size-11 place-items-center rounded-xl"
          aria-hidden
        >
          <UserRound className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{t('profile.welcomeTitle')}</h1>
        <p className="text-muted-foreground mt-2 mb-6 text-pretty">{t('profile.welcomeText')}</p>
        <ProfileForm
          focusName
          submitLabel={t('profile.continue')}
          onSaved={() => void navigate(from, { replace: true })}
        />
      </div>
    </main>
  )
}
