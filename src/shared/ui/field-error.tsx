import { useTranslation } from 'react-i18next'
import { isApiError } from '@/shared/api'

/** Error text tied to a field with aria-describedby; announced when it appears. */
export function FieldError({ id, error }: { id: string; error: unknown }) {
  const { t } = useTranslation()
  return (
    <p id={id} role="alert" className="text-destructive min-h-0 text-sm empty:hidden">
      {error ? t(`errors.${isApiError(error) ? error.code : 'backend_error'}`) : ''}
    </p>
  )
}
