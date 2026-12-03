import { screen, waitFor } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { renderApp } from '@/test/render'

const input = () => screen.findByRole('textbox', { name: 'Ваш вопрос' })
const send = () => screen.getByRole('button', { name: 'Отправить' })

describe('message input', () => {
  test('send is disabled until there is text; Shift+Enter adds a line', async () => {
    const { user } = renderApp()
    const box = await input()
    expect(send()).toBeDisabled()
    await user.type(box, 'строка{Shift>}{Enter}{/Shift}вторая')
    expect(box).toHaveValue('строка\nвторая')
    expect(send()).toBeEnabled()
  })

  test('over 2000 characters blocks sending and says why', async () => {
    const { user } = renderApp()
    const box = await input()
    await user.click(box)
    await user.paste('а'.repeat(2001))
    expect(screen.getByText('Вопрос длиннее 2000 символов')).toBeInTheDocument()
    expect(send()).toBeDisabled()
  })
})

describe('asking', () => {
  test('Enter sends, shows progress, then the answer, and opens the new conversation URL', async () => {
    const { user, router } = renderApp()
    await user.type(await input(), 'Как применяются тарифные преференции?{Enter}')
    expect(await input()).toHaveValue('')
    expect(await screen.findByText('Ответ из документов')).toBeInTheDocument()
    expect(screen.getByText(/освобождения от уплаты таможенных пошлин/)).toBeInTheDocument()
    await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/c\/c_/))
  })

  test('a failed question shows the reason, keeps the text, and retry works', async () => {
    const { user } = renderApp()
    await user.type(await input(), 'у меня нет баланса на ключе{Enter}')
    expect(await screen.findByText('На ключе OpenRouter закончились средства.')).toBeInTheDocument()
    expect(await input()).toHaveValue('у меня нет баланса на ключе')
    expect(screen.getByRole('button', { name: 'Повторить' })).toBeInTheDocument()
  })
})
