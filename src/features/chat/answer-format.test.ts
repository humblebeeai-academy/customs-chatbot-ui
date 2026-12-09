import { expect, test } from 'vitest'
import { answerBlock, emphasize } from './answer-format'

const bold = (t: string) =>
  emphasize(t)
    .filter((p) => p.bold)
    .map((p) => p.text)

test('emphasize bolds amounts with units and leaves bare numbers', () => {
  expect(
    bold(
      'в пределах нормы 300 долларов США. Раз в 6 календарных месяцев, до 2 литров, 200 штук сигарет, 100 г табака, 300 мл',
    ),
  ).toEqual(['300 долларов США', '6 календарных месяцев', '2 литров', '200 штук', '100 г', '300 мл'])
  expect(bold('сумма 100 000 000 сумов, статья 26, пункт 5, 10 кг общего веса')).toEqual([
    '100 000 000 сумов',
    '10 кг',
  ])
  expect(bold('в 2025 году, 3 главы')).toEqual([])
  expect(emphasize('без чисел')).toEqual([{ text: 'без чисел', bold: false }])
})

test('answerBlock makes a list from a colon lead and ; or , items', () => {
  expect(answerBlock('Нормы: авиатранспортом — 1000; ж/д — 500; авто — 300.')).toEqual({
    lead: 'Нормы:',
    items: ['авиатранспортом — 1000', 'ж/д — 500', 'авто — 300'],
  })
  expect(
    answerBlock('Можно ввозить: холодильник, плиту, телефон (включая мобильные, смартфоны), утюг.').items,
  ).toEqual(['холодильник', 'плиту', 'телефон (включая мобильные, смартфоны)', 'утюг'])
})

test('answerBlock keeps prose when there is no real list', () => {
  for (const t of [
    'Ввоз разрешен: товар, багаж.',
    'Без двоеточия, а, б, в, г.',
    'Важно: это правило. Далее, а, б, в, г.',
  ])
    expect(answerBlock(t).items).toEqual([])
})

test('emphasize leaves years in dates alone but keeps durations in years', () => {
  expect(bold('С 1 мая 2025 года нормы: 1000 долларов США')).toEqual(['1000 долларов США'])
  expect(bold('срок до 3 лет или 2 года')).toEqual(['3 лет', '2 года'])
})
