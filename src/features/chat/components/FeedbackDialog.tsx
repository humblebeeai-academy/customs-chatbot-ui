import { type RefObject, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Textarea } from '@/shared/ui/textarea'

const MAX_COMMENT = 1000

export function FeedbackDialog({
  open,
  onOpenChange,
  onSubmit,
  returnFocus,
}: {
  returnFocus: RefObject<HTMLButtonElement | null>
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (comment: string) => void
}) {
  const { t } = useTranslation()
  const [comment, setComment] = useState('')
  const fieldId = useId()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          returnFocus.current?.focus()
        }}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit(comment.trim())
            setComment('')
          }}
        >
          <DialogHeader>
            <DialogTitle>{t('chat.feedback.title')}</DialogTitle>
            <DialogDescription id={`${fieldId}-hint`}>{t('chat.feedback.description')}</DialogDescription>
          </DialogHeader>
          <Textarea
            aria-label={t('chat.feedback.title')}
            aria-describedby={`${fieldId}-hint`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={MAX_COMMENT}
            placeholder={t('chat.feedback.placeholder')}
            className="min-h-24"
          />
          <DialogFooter>
            <Button type="submit">{t('chat.feedback.send')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
