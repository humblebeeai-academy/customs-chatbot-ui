import { useEffect, useState } from 'react'

const DRAFT = 'chat-draft'
const SENDING = 'chat-sending'

/**
 * The question in the input survives a reload of the tab, including one that was still
 * being answered when the page reloaded. Kept in sessionStorage: this tab only, gone when it closes.
 */
export function useDraft() {
  const [draft, setDraft] = useState(
    () => sessionStorage.getItem(SENDING) ?? sessionStorage.getItem(DRAFT) ?? '',
  )
  useEffect(() => {
    if (draft) sessionStorage.setItem(DRAFT, draft)
    else sessionStorage.removeItem(DRAFT)
  }, [draft])
  return {
    draft,
    setDraft,
    markSending: (question: string) => {
      sessionStorage.setItem(SENDING, question)
      setDraft('')
    },
    markSettled: () => sessionStorage.removeItem(SENDING),
  }
}
