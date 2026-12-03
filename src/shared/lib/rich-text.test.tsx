import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { richText } from './rich-text'

test('richText puts tagged parts in place and keeps unknown tags as text', () => {
  const { container } = render(
    <p>{richText('A <b>x</b> and <i>y</i> <u>z</u>.', { b: (s) => <b>{s}</b>, i: (s) => <i>{s}</i> })}</p>,
  )
  expect(container.innerHTML).toBe('<p>A <b>x</b> and <i>y</i> z.</p>')
})
