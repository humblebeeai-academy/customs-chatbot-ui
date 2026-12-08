import { ArrowDown } from 'lucide-react'
import { type RefObject, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/button'

const NEAR_BOTTOM_PX = 120

/** Shows when the reader has scrolled up from the newest message; one click goes back down. */
export function ScrollToLatest({ scroller }: { scroller: RefObject<HTMLElement | null> }) {
  const { t } = useTranslation()
  const [away, setAway] = useState(false)

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const check = () => setAway(el.scrollHeight - el.scrollTop - el.clientHeight > NEAR_BOTTOM_PX)
    check()
    el.addEventListener('scroll', check, { passive: true })
    const resize = new ResizeObserver(check) // new messages change the height without a scroll event
    resize.observe(el.firstElementChild ?? el)
    return () => {
      el.removeEventListener('scroll', check)
      resize.disconnect()
    }
  }, [scroller])

  if (!away) return null
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t('chat.scrollToLatest')}
      onClick={() =>
        scroller.current?.scrollTo({
          top: scroller.current.scrollHeight,
          behavior: smooth ? 'smooth' : 'auto',
        })
      }
      className="bg-background absolute -top-12 left-1/2 -translate-x-1/2 rounded-full shadow-md"
    >
      <ArrowDown aria-hidden />
    </Button>
  )
}
