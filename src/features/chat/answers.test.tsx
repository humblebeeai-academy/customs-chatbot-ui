import { screen, waitFor, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { renderApp } from '@/test/render'

async function ask(question: string) {
  const app = renderApp()
  await app.user.type(await screen.findByRole('textbox', { name: 'Ваш вопрос' }), `${question}{Enter}`)
  return app
}

describe('answered', () => {
  test('marks open the source panel with the full пункт; Escape closes it', async () => {
    const { user } = await ask('Как выбрать или изменить таможенный режим?')
    const mark = await screen.findByRole('button', { name: /^Источник 1:/ })
    expect(screen.getAllByRole('button', { name: /^Источник/ })).toHaveLength(1) // two sentences, one shared mark
    await user.click(mark)
    const panel = await screen.findByRole('dialog')
    expect(within(panel).getByText(/Статья 26\. Выбор и изменение таможенного режима/)).toBeInTheDocument()
    expect(within(panel).getByText('Действует')).toBeInTheDocument()
    expect(within(panel).getByText('В силе с 22.04.2016')).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: 'Открыть на lex.uz' })).toHaveAttribute(
      'href',
      'https://lex.uz/docs/2876352',
    )
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  test('sources list numbers every cited пункт and opens it', async () => {
    const { user } = await ask('Какие документы нужны для ввоза автомобиля?')
    const list = await screen.findByRole('region', { name: 'Источники' })
    const items = within(list).getAllByRole('button')
    expect(items).toHaveLength(3)
    await user.click(items[2]!)
    expect(await screen.findByRole('dialog')).toHaveTextContent('Статья 300. Тарифные преференции')
  })
})

test('clarification is labelled, has no sources, and the input asks for the reply', async () => {
  await ask('ввоз авто')
  expect(await screen.findByText('Нужно уточнение')).toBeInTheDocument()
  expect(screen.getByText(/ответ придёт в этот же чат/)).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Источники' })).not.toBeInTheDocument()
  expect(screen.getByRole('textbox', { name: 'Ваш вопрос' })).toHaveAttribute(
    'placeholder',
    'Ответьте на уточняющий вопрос',
  )
})

test('not found shows tips and no sources', async () => {
  await ask('какая завтра погода в Ташкенте')
  expect(await screen.findByText('В документах не найдено')).toBeInTheDocument()
  expect(screen.getByText('Попробуйте переформулировать:')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Источники' })).not.toBeInTheDocument()
})

test('an example question sends on click', async () => {
  const { user } = renderApp()
  await user.click(await screen.findByRole('button', { name: /Сколько наличной валюты/ }))
  expect(await screen.findByText(/100 000 000 сумов/)).toBeInTheDocument()
})

test('feedback: thumbs up saves; thumbs down asks for a comment first', async () => {
  const { user } = await ask('Как выбрать или изменить таможенный режим?')
  const up = await screen.findByRole('button', { name: 'Полезный ответ' })
  await user.click(up)
  await waitFor(() => expect(up).toHaveAttribute('aria-pressed', 'true'))

  const down = screen.getByRole('button', { name: 'Неполезный ответ' })
  await user.click(down)
  const dialog = await screen.findByRole('dialog', { name: 'Что не так с ответом?' })
  await user.type(within(dialog).getByRole('textbox'), 'устаревшая норма')
  await user.click(within(dialog).getByRole('button', { name: 'Отправить' }))
  await waitFor(() => expect(down).toHaveAttribute('aria-pressed', 'true'))
  expect(up).toHaveAttribute('aria-pressed', 'false')
})
