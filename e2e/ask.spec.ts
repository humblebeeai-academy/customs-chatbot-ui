import { expect, type Page, test } from '@playwright/test'

async function signIn(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Войти через Google' }).click()
  await expect(page.getByRole('textbox', { name: 'Ваш вопрос' })).toBeVisible()
}

test('ask a question and get a cited answer (mock API)', async ({ page }) => {
  const errors: string[] = []
  // the signed-out GET /me answers 401, which the browser logs; anything else (a CSP block too) fails
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('401') && errors.push(m.text()))
  await signIn(page)
  const box = page.getByRole('textbox', { name: 'Ваш вопрос' })
  await box.fill('Как выбрать или изменить таможенный режим?')
  await box.press('Enter')
  await expect(page.getByText('Ищу в документах')).toBeVisible()
  await expect(page.getByText('Ответ из документов')).toBeVisible()
  await expect(page).toHaveURL(/\/c\/c_/)
  await page.getByRole('button', { name: /^Источник 1:/ }).click()
  const panel = page.getByRole('complementary', { name: 'Текст пункта' }).or(page.getByRole('dialog')) // column on desktop, sheet on phones
  await expect(panel.getByText('Действует')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  expect(errors).toEqual([])
})

test('stop button cancels the answer and puts the question back', async ({ page }) => {
  await signIn(page)
  const box = page.getByRole('textbox', { name: 'Ваш вопрос' })
  const question = 'Как выбрать или изменить таможенный режим?'
  await box.fill(question)
  await box.press('Enter')
  await page.getByRole('button', { name: 'Остановить ответ' }).click()
  await expect(page.getByText('Ответ остановлен')).toBeVisible()
  await expect(box).toHaveValue(question)
  await expect(page.getByText('Ответ из документов')).toBeHidden()
})

test('keyboard: skip link is the first stop and moves focus to the main area', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'no hardware keyboard')
  await signIn(page)
  await page.reload()
  await expect(page.getByRole('textbox', { name: 'Ваш вопрос' })).toBeVisible()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Перейти к содержимому' })
  await expect(skip).toBeFocused()
  await skip.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test('email code sign-in, then sign out from settings', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Электронная почта').fill('broker@example.uz')
  await page.getByRole('button', { name: 'Получить код' }).click()
  await page.getByLabel('Код из письма').fill('123456')
  await page.getByLabel(/Имя/).fill('Брокер')
  await page.getByRole('button', { name: 'Продолжить' }).click()
  await expect(page.getByRole('textbox', { name: 'Ваш вопрос' })).toBeVisible()
  await page.goto('/settings')
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
})
