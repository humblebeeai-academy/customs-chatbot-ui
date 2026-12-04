import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '@/test/render'

test('the sidebar hides and shows by button and Ctrl+B, is remembered, and focus follows', async () => {
  const { user } = renderApp('/')
  await user.click(await screen.findByRole('button', { name: 'Скрыть боковую панель' }, { timeout: 3000 })) // lazy layout chunk
  const show = screen.getByRole('button', { name: 'Показать боковую панель' })
  expect(screen.queryByRole('button', { name: 'Скрыть боковую панель' })).toBeNull()
  expect(localStorage.getItem('sidebar')).toBe('collapsed')
  await expect.poll(() => document.activeElement).toBe(show)

  await user.keyboard('{Control>}b{/Control}')
  expect(await screen.findByRole('button', { name: 'Скрыть боковую панель' })).toBeInTheDocument()
  expect(localStorage.getItem('sidebar')).toBeNull()
})

test('light by default; the sidebar switch turns dark on and back off', async () => {
  const { user } = renderApp('/')
  expect(document.documentElement).not.toHaveClass('dark')
  await user.click(await screen.findByRole('button', { name: 'Включить тёмную тему' }, { timeout: 3000 }))
  expect(document.documentElement).toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
  await user.click(screen.getByRole('button', { name: 'Включить светлую тему' }))
  expect(document.documentElement).not.toHaveClass('dark')
  expect(localStorage.getItem('theme')).toBeNull()
})
