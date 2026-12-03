import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/shared/ui/button'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="m-auto max-w-sm p-6 text-center">
      <p className="text-brand text-sm font-medium">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{t('notFound.title')}</h1>
      <p className="text-muted-foreground mt-2">{t('notFound.text')}</p>
      <Button asChild className="mt-6">
        <Link to="/">{t('notFound.home')}</Link>
      </Button>
    </div>
  )
}
