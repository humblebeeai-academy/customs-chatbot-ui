import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { renderApp } from '@/test/render'

async function askNew(user: ReturnType<typeof renderApp>['user'], question: string) {
  await user.click((await screen.findAllByRole('link', { name: 'Новый чат' }))[0]!)
  await user.type(await screen.findByRole('textbox', { name: 'Ваш вопрос' }), `${question}{Enter}`)
  await screen.findByRole('link', { name: question.slice(0, 60) })
}

describe('conversation history', () => {
  test('new chats appear in the sidebar and reopen with clickable citations', async () => {
    const { user, router } = renderApp()
    await askNew(user, 'Как выбрать или изменить таможенный режим?')
    const firstUrl = router.state.location.pathname
    await askNew(user, 'Какие тарифные преференции бывают?')
    const history = screen.getByRole('navigation', { name: 'История' })
    expect(within(history).getByText('Сегодня')).toBeInTheDocument()
    expect(
      within(history)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Какие тарифные преференции бывают?', 'Как выбрать или изменить таможенный режим?'])
    await user.click(
      within(history).getByRole('link', { name: 'Как выбрать или изменить таможенный режим?' }),
    )
    expect(router.state.location.pathname).toBe(firstUrl)
    await user.click(await screen.findByRole('button', { name: /^Источник 1:/ }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Статья 26')
    await waitFor(() =>
      expect(document.title).toBe('Как выбрать или изменить таможенный режим? · Customs Chatbot Assistant'),
    )
  })

  test('rename inline: Enter saves, Escape cancels', async () => {
    const { user } = renderApp()
    await askNew(user, 'Как выбрать или изменить таможенный режим?')
    await user.click(screen.getByRole('button', { name: /^Действия с чатом/ }))
    await user.click(await screen.findByRole('menuitem', { name: 'Переименовать' }))
    const field = await screen.findByRole('textbox', { name: 'Название чата' })
    await user.clear(field)
    await user.type(field, 'Режимы{Enter}')
    expect(await screen.findByRole('link', { name: 'Режимы' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Действия с чатом/ }))
    await user.click(await screen.findByRole('menuitem', { name: 'Переименовать' }))
    await user.type(await screen.findByRole('textbox', { name: 'Название чата' }), ' черновик{Escape}')
    expect(await screen.findByRole('link', { name: 'Режимы' })).toBeInTheDocument()
  })

  test('delete asks first, then removes the chat and leaves its page', async () => {
    const { user, router } = renderApp()
    await askNew(user, 'Как выбрать или изменить таможенный режим?')
    await user.click(screen.getByRole('button', { name: /^Действия с чатом/ }))
    await user.click(await screen.findByRole('menuitem', { name: 'Удалить' }))
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Удалить' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(await screen.findByText('Задайте первый вопрос: чат сохранится здесь')).toBeInTheDocument()
  })

  test('an unknown conversation URL says so', async () => {
    renderApp('/c/nope')
    expect(await screen.findByText('Возможно, ссылка устарела или чат был удалён.')).toBeInTheDocument()
  })
})

describe('history search', () => {
  test('filters chats by title, ignores case, and Escape clears', async () => {
    const { user } = renderApp()
    await askNew(user, 'Как выбрать или изменить таможенный режим?')
    await askNew(user, 'Какие тарифные преференции бывают?')
    const history = screen.getByRole('navigation', { name: 'История' })
    const search = within(history).getByRole('searchbox', { name: 'Поиск по чатам' })
    await user.type(search, 'ПРЕФЕРЕНЦ')
    expect(
      within(history)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(['Какие тарифные преференции бывают?'])
    await user.clear(search)
    await user.type(search, 'нет такого')
    expect(within(history).getByText('Чатов с таким названием нет')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(within(history).getAllByRole('link')).toHaveLength(2)
  })
})
