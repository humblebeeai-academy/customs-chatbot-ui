import { Scale } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export function Brand() {
  const { t } = useTranslation()
  return (
    <Link
      to="/"
      className="focus-visible:ring-ring flex items-center gap-2.5 rounded-md px-1 py-1 focus-visible:ring-2"
    >
      <span className="bg-brand text-brand-foreground grid size-8 place-items-center rounded-lg" aria-hidden>
        <Scale className="size-4.5" />
      </span>
      <span className="text-sm leading-tight font-semibold tracking-tight text-nowrap">{t('app.name')}</span>
    </Link>
  )
}
