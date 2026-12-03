import { describe, expect, test } from 'vitest'
import { api, call, isApiError, type Exchange } from '@/shared/api'
import { citedIn, reply } from './scenarios'

describe('mock scenarios', () => {
  test('every trigger reaches its status', () => {
    expect(reply('Какие тарифные преференции существуют?').kind).toBe('answered')
    expect(reply('пошлина?').kind).toBe('clarification_needed')
    expect(reply('Как приготовить плов дома?').kind).toBe('not_found')
    expect(reply('проверка ошибка ключа сейчас')).toMatchObject({ kind: 'error', code: 'key_invalid' })
  })

  test('answers keep the API contract: every sentence cited, citations unique and known', () => {
    for (const q of [
      'про преференции вопрос',
      'смена режима товара',
      'вывоз валюты наличными',
      'любой другой вопрос тут',
    ]) {
      const r = reply(q)
      if (r.kind !== 'answered') throw new Error(q)
      expect(r.sentences.every((s) => s.citation_ids.length > 0)).toBe(true)
      const ids = citedIn(r.sentences).map((c) => c.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('mock API through the typed client', () => {
  test('ask in a new conversation returns question, answer and titled conversation', async () => {
    const conversation = await call(api.POST('/conversations'))
    const exchange: Exchange = await call(
      api.POST('/conversations/{conversationId}/messages', {
        params: { path: { conversationId: conversation.id } },
        body: { question: 'Как применяются тарифные преференции?' },
      }),
    )
    expect(exchange.answer.status).toBe('answered')
    expect(exchange.answer.citations[0]?.act_title).toBe('Таможенный кодекс Республики Узбекистан')
    expect(exchange.conversation.title).toBe('Как применяются тарифные преференции?')
  })

  test('backend error codes arrive as ApiError', async () => {
    const conversation = await call(api.POST('/conversations'))
    const ask = call(
      api.POST('/conversations/{conversationId}/messages', {
        params: { path: { conversationId: conversation.id } },
        body: { question: 'у меня нет баланса на ключе' },
      }),
    )
    await expect(ask).rejects.toSatisfy((e) => isApiError(e, 'key_no_credit'))
  })
})
