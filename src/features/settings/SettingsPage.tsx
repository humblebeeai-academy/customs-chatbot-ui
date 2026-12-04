import { LogOut } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ProfileForm, useSignOut, useUser } from '@/features/auth'
import { useDisconnectKey } from '@/features/key'
import { LegalLinks } from '@/features/legal'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import { ConfirmButton } from './ConfirmButton'
import { ThemePicker } from './ThemePicker'
import { useDeleteAccount } from './api'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b py-6 last:border-b-0">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const me = useUser()
  const signOut = useSignOut()
  const disconnect = useDisconnectKey()
  const deleteAccount = useDeleteAccount()
  const initial = (me.name ?? me.email).charAt(0).toUpperCase()

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">{t('settings.title')}</h1>

        <Section title={t('settings.account')}>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar className="size-10">
              {me.avatar_url && <AvatarImage src={me.avatar_url} alt="" />}
              <AvatarFallback className="bg-brand-muted text-brand font-medium">{initial}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              {me.name && (
                <p className="truncate font-medium">{[me.name, me.surname].filter(Boolean).join(' ')}</p>
              )}
              <p className="text-muted-foreground truncate text-sm">{me.email}</p>
            </div>
            <Button
              variant="outline"
              disabled={signOut.isPending}
              onClick={() => signOut.mutate(undefined, { onSettled: () => void navigate('/sign-in') })}
            >
              <LogOut aria-hidden />
              {t('auth.signOut')}
            </Button>
          </div>
          <div className="mt-6">
            <ProfileForm submitLabel={t('profile.save')} onSaved={() => toast.success(t('profile.saved'))} />
          </div>
        </Section>

        <Section title={t('settings.key')}>
          <div className="flex flex-wrap items-center gap-3">
            <p className="flex-1 text-sm">
              {me.key.connected
                ? t('settings.keyConnected', { last4: me.key.last4 ?? '' })
                : t('settings.keyMissing')}
            </p>
            <Button asChild variant="outline">
              <Link to="/connect" state={{ from: '/settings' }}>
                {t(me.key.connected ? 'settings.replaceKey' : 'settings.connectKey')}
              </Link>
            </Button>
            {me.key.connected && (
              <ConfirmButton
                label={t('settings.disconnect')}
                title={t('settings.disconnectTitle')}
                text={t('settings.disconnectText')}
                confirm={t('settings.disconnect')}
                busy={disconnect.isPending}
                onConfirm={() =>
                  disconnect.mutate(undefined, { onSuccess: () => toast.success(t('settings.disconnected')) })
                }
              />
            )}
          </div>
        </Section>

        <Section title={t('settings.theme')}>
          <ThemePicker />
        </Section>

        <Section title={t('legal.footerLabel')}>
          <LegalLinks className="text-sm" />
        </Section>

        <Section title={t('settings.danger')}>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-muted-foreground flex-1 text-sm">{t('settings.deleteText')}</p>
            <ConfirmButton
              label={t('settings.delete')}
              title={t('settings.deleteTitle')}
              text={t('settings.deleteText')}
              confirm={t('settings.deleteConfirm')}
              busy={deleteAccount.isPending}
              onConfirm={() =>
                deleteAccount.mutate(undefined, {
                  onSuccess: () => {
                    toast.success(t('settings.deleted'))
                    void navigate('/sign-in')
                  },
                })
              }
            />
          </div>
        </Section>
      </div>
    </div>
  )
}
