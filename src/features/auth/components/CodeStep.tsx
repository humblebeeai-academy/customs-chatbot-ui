import { toast } from 'sonner'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { useEmailStart, useEmailVerify } from '../api'
import { useCountdown } from '../use-countdown'
import { FieldError } from '@/shared/ui/field-error'

const CODE_LENGTH = 6
const RESEND_AFTER_S = 60

export function CodeStep({ email, onChangeEmail }: { email: string; onChangeEmail: () => void }) {
  const { t } = useTranslation()
  const [code, setCode] = useState('')
  const verify = useEmailVerify()
  const resend = useEmailStart()
  const countdown = useCountdown(RESEND_AFTER_S)

  const submit = (value: string) => verify.mutate({ email, code: value })

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        submit(code)
      }}
    >
      <p className="text-muted-foreground text-sm">{t('auth.codeSentTo', { email })}</p>
      <label htmlFor="code" className="text-sm font-medium">
        {t('auth.code')}
      </label>
      <Input
        id="code"
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- appears right after the user asked for it, so focus follows their action
        autoFocus
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        title={t('auth.codeFormat')}
        value={code}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH)
          setCode(digits)
          if (digits.length === CODE_LENGTH && !verify.isPending) submit(digits)
        }}
        aria-invalid={verify.isError || undefined}
        aria-describedby="code-error"
        className="h-12 text-center font-mono text-xl tracking-[0.5em]"
      />
      <FieldError id="code-error" error={verify.error ?? resend.error} />
      <Button
        type="submit"
        size="lg"
        className="h-10"
        disabled={verify.isPending || code.length !== CODE_LENGTH}
      >
        {t('auth.verify')}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Button type="button" variant="link" className="h-auto p-0" onClick={onChangeEmail}>
          {t('auth.changeEmail')}
        </Button>
        <Button
          type="button"
          variant="link"
          className="h-auto p-0"
          disabled={countdown.left > 0 || resend.isPending}
          onClick={() =>
            resend.mutate(email, {
              onSuccess: () => {
                countdown.restart()
                setCode('')
                toast.success(t('auth.resent'))
              },
            })
          }
        >
          {countdown.left > 0 ? t('auth.resendIn', { seconds: countdown.left }) : t('auth.resend')}
        </Button>
      </div>
    </form>
  )
}
