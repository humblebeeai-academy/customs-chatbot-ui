import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cn } from '@/shared/lib/utils'
import { LEGAL_DOCS, legalPath } from './docs'

export function LegalLinks({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <nav aria-label={t('legal.footerLabel')} className={cn('text-muted-foreground text-xs', className)}>
      <ul className="flex flex-wrap gap-x-3">
        {LEGAL_DOCS.map((doc) => (
          <li key={doc}>
            <Link
              to={legalPath(doc)}
              className="hover:text-foreground inline-flex min-h-6 items-center underline-offset-4 hover:underline"
            >
              {t(`legal.docs.${doc}.title`)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
