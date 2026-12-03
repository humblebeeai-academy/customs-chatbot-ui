import { AlertCircle, ExternalLink, KeyRound, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { isApiError } from '@/shared/api'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'

const TOP_UP_URL = 'https://openrouter.ai/settings/credits'
const KEY_FIX = new Set(['key_missing', 'key_invalid'])

/** Each error says what happened and offers the one action that fixes it. The question stays in the input. */
export function AskError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const code = isApiError(error) ? error.code : 'backend_error'
  return (
    <Alert variant="destructive" className="flex flex-wrap items-center gap-3">
      <AlertCircle aria-hidden />
      <AlertDescription className="min-w-48 flex-1">{t(`errors.${code}`)}</AlertDescription>
      <div className="flex gap-2">
        {KEY_FIX.has(code) && (
          <Button asChild size="sm">
            <Link to="/connect" state={{ from: pathname }}>
              <KeyRound aria-hidden />
              {t('key.fix')}
            </Link>
          </Button>
        )}
        {code === 'key_no_credit' && (
          <Button asChild size="sm">
            <a href={TOP_UP_URL} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden />
              {t('key.topUp')}
            </a>
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RotateCcw aria-hidden />
          {t('chat.retry')}
        </Button>
      </div>
    </Alert>
  )
}
