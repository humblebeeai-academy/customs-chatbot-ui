import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

/** Side column on wide screens, modal sheet on phones. */
const sourcePanel = (page: Page) =>
  page.getByRole('complementary', { name: 'Текст пункта' }).or(page.getByRole('dialog'))

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function expectNoViolations(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze()
  const summary = violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join('; ')}`,
  )
  expect(summary, label).toEqual([])
}

async function signIn(page: Page) {
  await page.goto('/sign-in')
  await page.getByRole('button', { name: 'Войти через Google' }).click()
  await expect(page.getByRole('textbox', { name: 'Ваш вопрос' })).toBeVisible()
}

for (const scheme of ['light', 'dark'] as const) {
  test(`axe: every screen, ${scheme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('theme', t), scheme)
    await page.goto('/sign-in')
    await expect(page.getByRole('button', { name: 'Войти через Google' })).toBeVisible()
    await expectNoViolations(page, 'sign-in')
    // oxlint-disable no-await-in-loop -- pages and questions go one after another, like a user
    for (const doc of ['disclaimer', 'privacy', 'terms']) {
      await page.goto(`/legal/${doc}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectNoViolations(page, `legal ${doc}`)
    }

    await signIn(page)
    await expectNoViolations(page, 'welcome')

    const box = page.getByRole('textbox', { name: 'Ваш вопрос' })
    for (const q of [
      'Как выбрать или изменить таможенный режим?',
      'ввоз авто',
      'какая завтра погода',
      'нет баланса на ключе',
    ]) {
      await box.fill(q)
      await box.press('Enter')
      await expect(page.getByText('Ищу в документах')).toBeHidden({ timeout: 5000 })
    }
    // oxlint-enable no-await-in-loop
    await expectNoViolations(page, 'answer, clarification, not found, key error')

    await page
      .getByRole('button', { name: /^Источник 1:/ })
      .first()
      .click()
    await expect(sourcePanel(page)).toBeVisible()
    await page.waitForTimeout(400) // let the slide-in finish; mid-animation opacity skews contrast
    await expectNoViolations(page, 'source panel')
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Неполезный ответ' }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.waitForTimeout(400)
    await expectNoViolations(page, 'feedback dialog')
    await page.keyboard.press('Escape')

    await page.goto('/settings')
    await expect(page.getByRole('heading', { name: 'Настройки' })).toBeVisible()
    await expectNoViolations(page, 'settings')

    await page.goto('/connect')
    await page.getByRole('button', { name: 'Вставить ключ вручную' }).click()
    await expectNoViolations(page, 'connect key')

    await page.goto('/no-such-page')
    await expect(page.getByText('Страница не найдена')).toBeVisible()
    await expectNoViolations(page, '404')
  })
}

test('keyboard only: sign in by email, ask, open a source, close it', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'no hardware keyboard')
  await page.goto('/sign-in')
  await expect(page.getByRole('button', { name: 'Войти через Google' })).toBeVisible()
  await page.keyboard.press('Tab') // brand link
  await page.keyboard.press('Tab') // disclaimer link
  await page.keyboard.press('Tab') // Google
  await page.keyboard.press('Tab') // email field
  await page.keyboard.type('broker@example.uz')
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Код из письма')).toBeFocused()
  await page.keyboard.type('123456')
  await expect(page.getByLabel(/Имя/)).toBeFocused()
  await page.keyboard.type('Брокер')
  await page.keyboard.press('Enter')
  const box = page.getByRole('textbox', { name: 'Ваш вопрос' })
  await expect(box).toBeVisible()
  await box.focus()
  await page.keyboard.type('Как выбрать или изменить таможенный режим?')
  await page.keyboard.press('Enter')
  const mark = page.getByRole('button', { name: /^Источник 1:/ }).first()
  await expect(mark).toBeVisible()
  await mark.focus()
  await page.keyboard.press('Enter')
  await expect(sourcePanel(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(sourcePanel(page)).toBeHidden()
  await expect(mark).toBeFocused()
})
