import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

/** Copies text and confirms with a toast; failure (no permission, insecure page) is shown, not hidden. */
export function useCopy() {
  const { t } = useTranslation()
  return (text: string) =>
    navigator.clipboard.writeText(text).then(
      () => toast.success(t('common.copied')),
      () => toast.error(t('common.copyFailed')),
    )
}
