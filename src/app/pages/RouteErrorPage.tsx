import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useRouteError } from 'react-router'
import { Button } from '@/shared/ui/button'

/** Last line of defence: a render error anywhere below the router shows this instead of a blank page. */
export function RouteErrorPage() {
  const { t } = useTranslation()
  const error = useRouteError()
  useEffect(() => console.error(error), [error])
  return (
    <div role="alert" className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="max-w-sm">
        <h1 className="text-2xl font-semibold tracking-tight">{t('crash.title')}</h1>
        <p className="text-muted-foreground mt-2">{t('crash.text')}</p>
        <Button className="mt-6" onClick={() => window.location.reload()}>
          {t('crash.reload')}
        </Button>
      </div>
    </div>
  )
}
