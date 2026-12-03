import { useEffect, useState } from 'react'

export const PROGRESS_STEPS = ['searching', 'checking', 'writing'] as const
export type ProgressStep = (typeof PROGRESS_STEPS)[number]
const STEP_MS = 2500

/**
 * Advances through the steps while the caller is mounted (it mounts only while a question is in flight).
 * ponytail: time-based; switch to real server events once the backend streams them.
 */
export function useProgressStep(): ProgressStep {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((i) => Math.min(i + 1, PROGRESS_STEPS.length - 1)),
      STEP_MS,
    )
    return () => window.clearInterval(timer)
  }, [])
  return PROGRESS_STEPS[index] ?? 'searching'
}
