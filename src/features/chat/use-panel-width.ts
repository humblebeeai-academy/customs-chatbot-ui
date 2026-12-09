import { type KeyboardEvent, type PointerEvent as ReactPointerEvent, useState } from 'react'

const KEY = 'source-panel-width'
const MIN = 380
const TEXT_WIDTH = 440
const STEP = 32

/** Keeps the width between MIN and 60% of the window, so the chat never gets squeezed out. */
export function clampWidth(px: number, windowWidth: number): number {
  return Math.round(Math.min(Math.max(px, MIN), Math.max(MIN, windowWidth * 0.6)))
}

/** Width the user dragged to (remembered), else a default: half the window for tables, narrower for text. */
export function usePanelWidth(hasTable: boolean) {
  const [saved, setSaved] = useState(() => Number(localStorage.getItem(KEY)) || null)
  const width = clampWidth(saved ?? (hasTable ? window.innerWidth / 2 : TEXT_WIDTH), window.innerWidth)
  const set = (px: number) => {
    const next = clampWidth(px, window.innerWidth)
    setSaved(next)
    localStorage.setItem(KEY, String(next))
  }
  /** Drag from the panel's left edge: moving left widens it. */
  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    const startX = e.clientX
    const startWidth = width
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const move = (ev: PointerEvent) => set(startWidth + startX - ev.clientX)
    const up = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
  }
  /** Keyboard resize for the separator: arrows by STEP px. */
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') set(width + STEP)
    else if (e.key === 'ArrowRight') set(width - STEP)
    else return
    e.preventDefault()
  }
  /** Double-click on the edge: back to the default width. */
  const reset = () => {
    setSaved(null)
    localStorage.removeItem(KEY)
  }
  return { width, min: MIN, onPointerDown, onKeyDown, reset }
}
