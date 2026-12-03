import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useEmailStart } from '../api'
import { CodeStep } from './CodeStep'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { FieldError } from '@/shared/ui/field-error'

/** Two steps: email, then the 6-digit code. No password anywhere. */
export function EmailSignIn() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const start = useEmailStart()

  if (sentTo) return <CodeStep email={sentTo} onChangeEmail={() => setSentTo(null)} />

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        const value = email.trim()
        start.mutate(value, { onSuccess: () => setSentTo(value) })
      }}
    >
      <label htmlFor="email" className="text-sm font-medium">
        {t('auth.email')}
      </label>
      <Input
        id="email"
        type="email"
        required
        maxLength={254}
        autoComplete="email"
        inputMode="email"
        placeholder={t('auth.emailPlaceholder')}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={start.isError || undefined}
        aria-describedby={start.isError ? 'email-error' : undefined}
        className="h-10"
      />
      <FieldError id="email-error" error={start.error} />
      <Button type="submit" size="lg" className="h-10" disabled={start.isPending}>
        {t('auth.sendCode')}
      </Button>
    </form>
  )
}
