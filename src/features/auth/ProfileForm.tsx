import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/button'
import { FieldError } from '@/shared/ui/field-error'
import { Input } from '@/shared/ui/input'
import { useUpdateProfile } from './api'
import { useUser } from './user'

const MAX = 80

/** Name (required) and surname (optional). Used in Settings and after the first sign-in. */
type Props = { submitLabel: string; onSaved?: () => void; focusName?: boolean }

export function ProfileForm({ submitLabel, onSaved, focusName }: Props) {
  const { t } = useTranslation()
  const me = useUser()
  const update = useUpdateProfile()
  const [name, setName] = useState(me.name ?? '')
  const [surname, setSurname] = useState(me.surname ?? '')
  const unchanged = name.trim() === (me.name ?? '') && surname.trim() === (me.surname ?? '')

  return (
    <form
      className="@container grid gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        update.mutate({ name: name.trim(), surname: surname.trim() || null }, { onSuccess: onSaved })
      }}
    >
      <div className="grid gap-4 @md:grid-cols-2">
        <div className="grid gap-1.5">
          <label htmlFor="profile-name" className="text-sm font-medium">
            {t('profile.name')} <span aria-hidden>*</span>
          </label>
          <Input
            id="profile-name"
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- only on the welcome step, right after signing in
            autoFocus={focusName}
            required
            maxLength={MAX}
            autoComplete="given-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-describedby="profile-error"
            className="h-10"
          />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor="profile-surname" className="text-sm font-medium">
            {t('profile.surname')}{' '}
            <span className="text-muted-foreground font-normal">{t('profile.optional')}</span>
          </label>
          <Input
            id="profile-surname"
            maxLength={MAX}
            autoComplete="family-name"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            className="h-10"
          />
        </div>
      </div>
      <FieldError id="profile-error" error={update.error} />
      <Button
        type="submit"
        className="h-10 @md:justify-self-start"
        disabled={!name.trim() || unchanged || update.isPending}
      >
        {submitLabel}
      </Button>
    </form>
  )
}
