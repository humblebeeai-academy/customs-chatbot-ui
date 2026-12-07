import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { lawBlocks } from '../law-blocks'
import { LawText } from './LawText'

const TEXT = `Нормы ввоза:
| № | Товар | Количество |
| --- | --- | --- |
| 1. | Холодильник | 1 ед. |
| 2. | Утюг | 1 ед. |
* Стоимость включается в нормы.`

test('lawBlocks splits text and a Markdown table with its header', () => {
  expect(lawBlocks(TEXT)).toEqual([
    { kind: 'text', text: 'Нормы ввоза:' },
    {
      kind: 'table',
      head: ['№', 'Товар', 'Количество'],
      rows: [
        ['1.', 'Холодильник', '1 ед.'],
        ['2.', 'Утюг', '1 ед.'],
      ],
    },
    { kind: 'text', text: '* Стоимость включается в нормы.' },
  ])
})

test('a table without a rule line has no header', () => {
  expect(lawBlocks('| a | b |\n| c | d |')).toEqual([
    {
      kind: 'table',
      head: null,
      rows: [
        ['a', 'b'],
        ['c', 'd'],
      ],
    },
  ])
})

test('LawText draws the table as a table', () => {
  render(<LawText text={TEXT} />)
  expect(screen.getByRole('columnheader', { name: 'Товар' })).toBeInTheDocument()
  expect(screen.getByRole('cell', { name: 'Холодильник' })).toBeInTheDocument()
  expect(screen.queryByText(/\| ---/)).not.toBeInTheDocument()
})

test('bold marks become strong, and a one-cell row spans the whole table', () => {
  render(<LawText text={'| № | Маршрут |\n| --- | --- |\n| **8-й маршрут** |\n| 1. | Ходжейли |'} />)
  const title = screen.getByText('8-й маршрут')
  expect(title.tagName).toBe('STRONG')
  expect(title.closest('td')).toHaveAttribute('colspan', '2')
})
