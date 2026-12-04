import { expect, test } from '@playwright/test'

test('a saved dark theme is applied before the app renders (no flash)', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark')
    document.addEventListener('DOMContentLoaded', () => {
      ;(window as unknown as { classAtLoad: string }).classAtLoad = document.documentElement.className
    })
  })
  await page.goto('/sign-in')
  expect(await page.evaluate(() => (window as unknown as { classAtLoad: string }).classAtLoad)).toContain(
    'dark',
  )
})

test('light is the default, even when the OS is dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/sign-in')
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})

test('the system choice follows the OS setting', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'system'))
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/sign-in')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})
