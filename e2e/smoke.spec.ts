import { expect, test } from '@playwright/test'

test('app loads with title and Russian lang', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Customs Chatbot Assistant')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
})
