import { describe, expect, test } from 'vitest'
import { lawPath, shortPath, tidyCase } from './law-path'

const path = (p: string) => lawPath({ act_title: 'Узбекское название', path: p })
const levels = (p: string) => path(p).levels

describe('lawPath', () => {
  test('lifts the act kind and Russian name out of the path and shortens the annex', () => {
    const p = path(
      'ПОСТАНОВЛЕНИЕ КАБИНЕТ МИНИСТРОВ РЕСПУБЛИКИ УЗБЕКИСТАН О мерах по совершенствованию > ПРИЛОЖЕНИЕ № 3 к Постановлению Кабинета Министров от 19 апреля 2025 года № 244 > ПОЛОЖЕНИЕ о порядке > 3-боб. Уплата > п. 11',
    )
    expect(p.kind).toBe('Постановление Кабинет Министров Республики Узбекистан')
    expect(p.title).toBe('О мерах по совершенствованию')
    expect(p.levels.map((l) => l.short)).toEqual([
      'Приложение № 3',
      'Положение о порядке',
      '3-боб. Уплата',
      'п. 11',
    ])
    expect(p.levels[0]?.full).toMatch(/^Приложение № 3 к Постановлению/)
  })

  test('keeps the act title when the head names no act, and the preamble as a level', () => {
    expect(path('Указ Президента Республики Узбекистан > п. 2')).toEqual({
      kind: 'Указ Президента Республики Узбекистан',
      title: 'Узбекское название',
      levels: [{ short: 'п. 2', full: 'п. 2' }],
    })
    expect(
      path('Постановление Кабинета Министров Республики Узбекистан В целях обеспечения > п. 1').levels[0]
        ?.short,
    ).toBe('В целях обеспечения')
  })

  test('drops a level that only repeats the act title', () => {
    const p = path(
      'Постановление Кабинета Министров Республики Узбекистан О мерах по дальнейшему совершенствованию > О МЕРАХ ПО ДАЛЬНЕЙШЕМУ СОВЕРШЕНСТВОВАНИЮ > п. 1',
    )
    expect(p.levels.map((l) => l.short)).toEqual(['п. 1'])
  })

  test('code paths pass through', () => {
    expect(path('Глава 28. Формы контроля > Статья 193. Осмотр')).toEqual({
      kind: null,
      title: 'Узбекское название',
      levels: [
        { short: 'Глава 28. Формы контроля', full: 'Глава 28. Формы контроля' },
        { short: 'Статья 193. Осмотр', full: 'Статья 193. Осмотр' },
      ],
    })
  })

  test('puts the number after an Uzbek-order heading', () => {
    expect(
      levels('3-ГЛАВА. ОБЩИЕ ПОЛОЖЕНИЯ > 2-ПРИЛОЖЕНИЕ к Положению > 1-§ > п. 1').map((l) => l.short),
    ).toEqual(['Глава 3. Общие положения', 'Приложение № 2', '§ 1', 'п. 1'])
  })
})

test('tidyCase lowers ALL CAPS runs but keeps names, numerals and short abbreviations', () => {
  expect(tidyCase('ГЛАВА VIII. АДМИНИСТРАТИВНАЯ ОТВЕТСТВЕННОСТЬ ЗА ПРАВОНАРУШЕНИЯ')).toBe(
    'Глава VIII. Административная ответственность за правонарушения',
  )
  expect(tidyCase('ПЕРЕЧЕНЬ товаров ТН ВЭД Республики Узбекистан')).toBe(
    'Перечень товаров ТН ВЭД Республики Узбекистан',
  )
  expect(tidyCase('Глава 3. т. е. товары ТН ВЭД')).toBe('Глава 3. т. е. товары ТН ВЭД')
})

test('shortPath names the parent by its number before the пункт', () => {
  expect(shortPath(levels('ПРАВИЛА > Глава 3. Вывоз наличных валютных средств > п. 5'))).toBe(
    'Глава 3 › п. 5',
  )
  expect(shortPath(levels('ПРИЛОЖЕНИЕ № 1 к постановлению > ПРАВИЛА > п. 2'))).toBe('Правила › п. 2')
  expect(shortPath(levels('п. 1'))).toBe('п. 1')
})
