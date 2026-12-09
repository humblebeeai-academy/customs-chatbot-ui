import { type UIEvent, useState } from 'react'

/** True once a scroll area has left the top: for a divider that shows only while content slides under a bar. */
export function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  const onScroll = (e: UIEvent<HTMLElement>) => setScrolled(e.currentTarget.scrollTop > 0)
  return { scrolled, onScroll }
}
