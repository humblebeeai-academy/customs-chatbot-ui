import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/shared/ui/input'

const MAX_TITLE = 120

/** Inline rename: Enter or leaving the field saves, Escape cancels. */
export function RenameField({
  initial,
  onDone,
}: {
  initial: string
  onDone: (title: string | null) => void
}) {
  const { t } = useTranslation()
  const [value, setValue] = useState(initial)
  const cancelled = useRef(false) // Escape unmounts the field; a blur after that must not save
  return (
    <Input
      // oxlint-disable-next-line jsx-a11y/no-autofocus -- opened by the user's Rename command
      autoFocus
      aria-label={t('history.titleLabel')}
      maxLength={MAX_TITLE}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={() => !cancelled.current && onDone(value.trim() || null)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          e.preventDefault()
          cancelled.current = true
          onDone(null)
        }
      }}
      className="h-9 text-sm"
    />
  )
}
