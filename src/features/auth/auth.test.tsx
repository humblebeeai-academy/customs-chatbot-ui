import { screen, waitFor } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { db, resetDb } from '@/mocks/db'
import { renderApp } from '@/test/render'

const signedOut = () => resetDb(false)

describe('route guard', () => {
  test('signed-out users land on sign-in and return to the page they asked for', async () => {
    signedOut()
    const { user, router } = renderApp('/settings')
    expect(await screen.findByRole('button', { name: 'Войти через Google' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/sign-in')
    await user.click(screen.getByRole('button', { name: 'Войти через Google' }))
    expect(await screen.findByRole('heading', { name: 'Настройки' })).toBeInTheDocument()
  })

  test('an expired session sends the user to sign in and says why', async () => {
    const { user } = renderApp()
    const box = await screen.findByRole('textbox', { name: 'Ваш вопрос' })
    db.me = null
    await user.type(box, 'Как выбрать таможенный режим?{Enter}')
    expect(await screen.findByText('Сессия истекла. Войдите снова.')).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: 'Войти через Google' })).toBeInTheDocument()
  })
})

async function startWith(email: string) {
  signedOut()
  const app = renderApp('/sign-in')
  await app.user.type(await screen.findByLabelText('Электронная почта'), email)
  await app.user.click(screen.getByRole('button', { name: 'Получить код' }))
  return app
}

describe('email code sign-in', () => {
  test('six digits sign in on their own; a new account gives its name first', async () => {
    const { user, router } = await startWith('lawyer@firm.uz')
    expect(await screen.findByText(/lawyer@firm\.uz/)).toBeInTheDocument()
    await user.click(await screen.findByLabelText('Код из письма'))
    await user.paste('12 34 56')
    await waitFor(() => expect(router.state.location.pathname).toBe('/welcome'))
    const next = await screen.findByRole('button', { name: 'Продолжить' })
    expect(next).toBeDisabled()
    await user.type(screen.getByLabelText(/Имя/), 'Анна')
    await user.click(next)
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(db.me).toMatchObject({ name: 'Анна', surname: null })
  })

  test('wrong and expired codes are explained; resend waits 60 s', async () => {
    const { user } = await startWith('lawyer@firm.uz')
    const code = await screen.findByLabelText('Код из письма')
    await user.type(code, '111111')
    expect(await screen.findByText('Неверный код.')).toBeInTheDocument()
    await user.clear(code)
    await user.type(code, '000000')
    expect(await screen.findByText('Код истёк. Запросите новый.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Отправить снова через \d+ с/ })).toBeDisabled()
  })
})

function noKey() {
  db.me = { ...db.me!, key: { connected: false, last4: null } }
}

describe('OpenRouter key', () => {
  test('without a key the chat sends you to connect one; a pasted key is checked', async () => {
    noKey()
    const { user, router } = renderApp('/')
    await user.click(await screen.findByRole('button', { name: 'Вставить ключ вручную' }))
    const input = screen.getByLabelText('Ключ OpenRouter')
    expect(input).toHaveAttribute('type', 'password')
    await user.type(input, 'sk-wrong-format-123456789')
    expect(screen.getByRole('button', { name: 'Сохранить ключ' })).toBeDisabled()
    await user.clear(input)
    await user.type(input, 'sk-or-v1-abcdef1234567890')
    await user.click(screen.getByRole('button', { name: 'Сохранить ключ' }))
    expect(await screen.findByRole('textbox', { name: 'Ваш вопрос' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(db.me!.key).toEqual({ connected: true, last4: '7890' })
  })

  test('key errors offer the fix and keep the question', async () => {
    const { user } = renderApp()
    await user.type(
      await screen.findByRole('textbox', { name: 'Ваш вопрос' }),
      'ошибка ключа при вопросе{Enter}',
    )
    expect(await screen.findByRole('link', { name: 'Подключить ключ' })).toHaveAttribute('href', '/connect')
    expect(screen.getByRole('textbox', { name: 'Ваш вопрос' })).toHaveValue('ошибка ключа при вопросе')
  })
})

test('a failed Google sign-in says so on the sign-in page', async () => {
  signedOut()
  renderApp('/sign-in?error=google')
  expect(await screen.findByText(/Не удалось войти через Google/)).toBeInTheDocument()
})
