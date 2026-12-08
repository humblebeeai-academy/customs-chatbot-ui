import { Monitor, Moon, Sun } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils'
import { type Theme, useTheme } from '@/shared/theme/use-theme'

const OPTIONS = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
] as const satisfies { value: Theme; icon: unknown }[]

/** Native radio group styled as a segmented control: arrow keys and screen readers work as usual. */
export function ThemePicker() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  return (
    <fieldset>
      <legend className="sr-only">{t('settings.theme')}</legend>
      <div className="bg-muted inline-flex rounded-lg p-1">
        {OPTIONS.map(({ value, icon: Icon }) => (
          <label
            key={value}
            className={cn(
              'has-focus-visible:ring-ring/50 flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-sm transition-colors has-focus-visible:ring-2',
              theme === value ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <input
              type="radio"
              name="theme"
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
              className="sr-only"
            />
            <Icon aria-hidden className="size-4" />
            {t(`settings.themes.${value}`)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
