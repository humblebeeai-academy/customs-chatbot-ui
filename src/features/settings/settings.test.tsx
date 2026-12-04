import { screen, waitFor, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { db } from '@/mocks/db'
import { renderApp } from '@/test/render'

test('disconnect the key after confirming', async () => {
  const { user } = renderApp('/settings')
  expect(await screen.findByText('Подключён, оканчивается на a1b2')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Отключить' }))
  const dialog = await screen.findByRole('alertdialog')
  await user.click(within(dialog).getByRole('button', { name: 'Отключить' }))
  expect(await screen.findByText('Не подключён')).toBeInTheDocument()
  expect(db.me!.key.connected).toBe(false)
})

test('cancel keeps the data; confirm deletes it and signs out', async () => {
  const { user, router } = renderApp('/settings')
  await user.click(await screen.findByRole('button', { name: 'Удалить мои данные' }))
  await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Отмена' }))
  expect(db.me).not.toBeNull()
  await user.click(screen.getByRole('button', { name: 'Удалить мои данные' }))
  await user.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Удалить навсегда' }),
  )
  await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))
  expect(db.me).toBeNull()
})

test('sign out', async () => {
  const { user, router } = renderApp('/settings')
  await user.click(await screen.findByRole('button', { name: 'Выйти' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))
})

test('theme choice is a radio group', async () => {
  const { user } = renderApp('/settings')
  await user.click(await screen.findByRole('radio', { name: 'Тёмная' }))
  expect(document.documentElement).toHaveClass('dark')
})

test('name is required, surname optional; saving updates the account', async () => {
  const { user } = renderApp('/settings')
  const name = await screen.findByLabelText(/Имя/)
  const save = screen.getByRole('button', { name: 'Сохранить' })
  expect(save).toBeDisabled() // nothing changed yet
  await user.clear(name)
  expect(save).toBeDisabled()
  await user.type(name, 'Анна')
  await user.clear(screen.getByLabelText(/Фамилия/))
  await user.click(save)
  await waitFor(() => expect(db.me).toMatchObject({ name: 'Анна', surname: null }))
  expect(await screen.findByText('Имя сохранено')).toBeInTheDocument()
})
