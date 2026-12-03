import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ExternalLink, Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { authKeys, type FromState, useUser } from '@/features/auth'
import { goToBackend } from '@/shared/api'
import { Brand } from '@/shared/ui/brand'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { FieldError } from '@/shared/ui/field-error'
import { KEY_PATTERN, useSaveKey } from './api'

const PRICING_URL = 'https://openrouter.ai/models'

export function ConnectKeyPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const from = (useLocation().state as FromState)?.from ?? '/'
  const [pasting, setPasting] = useState(false)
  const [key, setKey] = useState('')
  const [visible, setVisible] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const save = useSaveKey()
  const me = useUser()
  const canGoBack = me.key.connected || from === '/settings' // first run: the chat would only send the user back here
  const formatOk = KEY_PATTERN.test(key.trim())

  const done = () => {
    toast.success(t('key.connected'))
    void navigate(from, { replace: true })
  }

  async function connect() {
    setConnecting(true)
    await goToBackend('/openrouter/connect')
    await queryClient.invalidateQueries({ queryKey: authKeys.me }) // only reached with mocks
    setConnecting(false)
    done()
  }

  return (
    <main id="main" className="bg-sidebar grid min-h-dvh place-items-center p-4">
      <div className="bg-background w-full max-w-md rounded-2xl border p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between">
          <Brand />
          {canGoBack && (
            <Button asChild variant="ghost" size="sm">
              <Link to={from}>
                <ArrowLeft aria-hidden />
                {t('key.back')}
              </Link>
            </Button>
          )}
        </div>
        <span
          className="bg-brand-muted text-brand mt-8 grid size-11 place-items-center rounded-xl"
          aria-hidden
        >
          <KeyRound className="size-5" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{t('key.title')}</h1>
        <p className="text-muted-foreground mt-2 text-pretty">{t('key.why')}</p>
        <p className="text-muted-foreground mt-3 flex gap-2 text-sm">
          <ShieldCheck aria-hidden className="text-success size-4.5 shrink-0" />
          {t('key.safe')}
        </p>

        <Button size="lg" className="mt-6 h-10 w-full" disabled={connecting} onClick={() => void connect()}>
          {connecting && <Loader2 className="animate-spin" aria-hidden />}
          {t('key.connect')}
        </Button>

        {pasting ? (
          <form
            className="mt-6 grid gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              save.mutate(key.trim(), {
                onSuccess: () => {
                  setKey('')
                  done()
                },
              })
            }}
          >
            <label htmlFor="key" className="text-sm font-medium">
              {t('key.label')}
            </label>
            <div className="relative">
              <Input
                id="key"
                // oxlint-disable-next-line jsx-a11y/no-autofocus -- appears right after the user asked for it, so focus follows their action
                autoFocus
                type={visible ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                placeholder="sk-or-..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                aria-invalid={save.isError || undefined}
                aria-describedby="key-hint key-error"
                className="h-10 pr-10 font-mono"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="absolute top-1.5 right-1.5"
                aria-label={t(visible ? 'key.hide' : 'key.show')}
                aria-pressed={visible}
                onClick={() => setVisible((v) => !v)}
              >
                {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </Button>
            </div>
            <p id="key-hint" className="text-muted-foreground text-xs">
              {t('key.format')}
            </p>
            <FieldError id="key-error" error={save.error} />
            <Button type="submit" variant="outline" className="h-10" disabled={!formatOk || save.isPending}>
              {t('key.save')}
            </Button>
          </form>
        ) : (
          <Button variant="link" className="mt-3 h-auto w-full p-0" onClick={() => setPasting(true)}>
            {t('key.pasteInstead')}
          </Button>
        )}

        <a
          href={PRICING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-foreground mt-6 inline-flex items-center gap-1.5 text-sm underline-offset-4 hover:underline"
        >
          {t('key.pricing')}
          <ExternalLink aria-hidden className="size-3.5" />
        </a>
      </div>
    </main>
  )
}
