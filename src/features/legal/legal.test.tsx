import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { db } from '@/mocks/db'
import { renderApp } from '@/test/render'

test('legal pages open signed out, from the sign-in links', async () => {
  db.me = null
  const { user, router } = renderApp('/sign-in')
  await user.click(await screen.findByRole('link', { name: 'политику конфиденциальности' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Политика конфиденциальности' })).toBeVisible()
  expect(router.state.location.pathname).toBe('/legal/privacy')
  expect(screen.getByRole('heading', { level: 2, name: 'Как удалить данные' })).toBeVisible()
  expect(screen.queryByText('Вопросы по этим документам:')).toBeNull() // no contact configured, no line
})

test('legal pages stay reachable when signed in', async () => {
  renderApp('/legal/terms')
  expect(await screen.findByRole('heading', { level: 1, name: 'Условия использования' })).toBeVisible()
})
