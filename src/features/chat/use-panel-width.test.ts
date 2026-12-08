import { describe, expect, it } from 'vitest'
import { clampWidth } from './use-panel-width'

describe('clampWidth', () => {
  it('keeps the panel between 380px and 60% of the window', () => {
    expect(clampWidth(200, 1440)).toBe(380)
    expect(clampWidth(500, 1440)).toBe(500)
    expect(clampWidth(1200, 1440)).toBe(864)
  })
  it('never goes under the minimum on narrow windows', () => {
    expect(clampWidth(900, 500)).toBe(380)
  })
})
