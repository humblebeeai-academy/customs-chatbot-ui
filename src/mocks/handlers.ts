import { delay, http, HttpResponse } from 'msw'
import type { AskEvent, AskStage, Conversation, ErrorCode, Exchange, Message } from '@/shared/api'
import { env } from '@/shared/config/env'
import { db, newId, signIn } from './db'
import { answerMessage, reply, type Reply } from './scenarios'

const url = (path: string) => `${env.apiBaseUrl}${path}`
const fail = (status: number, code: ErrorCode, message: string) =>
  HttpResponse.json({ code, message }, { status })
const unauthenticated = () => fail(401, 'unauthenticated', 'Войдите в систему')
const ASK_DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 1200
const STAGES: AskStage[] = ['understand', 'search', 'select', 'write', 'check']

function owned(id: string) {
  return db.me ? db.conversations.get(id) : undefined
}

function touch(id: string, title?: string): Conversation {
  const current = db.conversations.get(id)!
  const next = { ...current, title: title ?? current.title, updated_at: new Date().toISOString() }
  db.conversations.set(id, next)
  return next
}

const readQuestion = async (request: Request) => ((await request.json()) as { question: string }).question

/** Checks the real backend makes before it starts answering. */
function refuse(id: string, question: string) {
  if (!db.me) return unauthenticated()
  if (!owned(id)) return fail(404, 'not_found', 'Чат не найден')
  if (!db.me.key.connected) return fail(400, 'key_missing', 'Подключите ключ OpenRouter')
  if (question.length > 2000) return fail(400, 'too_long', 'Вопрос длиннее 2000 символов')
  return null
}

/** Stores the question and the scripted reply, or returns the scripted error. */
function answer(id: string, question: string): Exchange | Extract<Reply, { kind: 'error' }> {
  const r = reply(question)
  if (r.kind === 'error') return r
  const now = new Date().toISOString()
  const q: Message = {
    id: newId('m'),
    role: 'user',
    created_at: now,
    status: null,
    text: question,
    sentences: [],
    citations: [],
    feedback: null,
  }
  const a = answerMessage(newId('m'), r, now)
  db.messages.set(id, [...(db.messages.get(id) ?? []), q, a])
  const isFirst = db.messages.get(id)!.length === 2
  return { question: q, answer: a, conversation: touch(id, isFirst ? question.slice(0, 60) : undefined) }
}

export const handlers = [
  http.get(url('/me'), () => (db.me ? HttpResponse.json(db.me) : unauthenticated())),
  http.patch(url('/me'), async ({ request }) => {
    if (!db.me) return unauthenticated()
    const { name, surname } = (await request.json()) as { name: string; surname?: string | null }
    db.me = { ...db.me, name: name.trim(), surname: surname?.trim() || null }
    return HttpResponse.json(db.me)
  }),
  http.delete(url('/me'), () => {
    db.me = null
    db.conversations.clear()
    db.messages.clear()
    return new HttpResponse(null, { status: 204 })
  }),
  http.post(url('/auth/email/start'), async () => {
    await delay(import.meta.env.MODE === 'test' ? 0 : 400)
    return new HttpResponse(null, { status: 204 })
  }),
  http.post(url('/auth/email/verify'), async ({ request }) => {
    const body = (await request.json()) as { email: string; code: string }
    await delay(import.meta.env.MODE === 'test' ? 0 : 400)
    if (body.code === '000000') return fail(400, 'code_expired', 'Код истёк')
    if (body.code !== db.pendingCode) return fail(400, 'code_invalid', 'Неверный код')
    signIn(body.email)
    return HttpResponse.json(db.me)
  }),
  http.get(url('/auth/google/login'), () => {
    signIn()
    return HttpResponse.redirect('/', 302)
  }),
  http.post(url('/auth/logout'), () => {
    db.me = null
    return new HttpResponse(null, { status: 204 })
  }),
  http.get(url('/openrouter/connect'), () => {
    if (!db.me) return unauthenticated()
    db.me = { ...db.me, key: { connected: true, last4: 'or42' } }
    return HttpResponse.redirect('/', 302)
  }),
  http.put(url('/openrouter/key'), async ({ request }) => {
    const { key } = (await request.json()) as { key: string }
    if (!db.me) return unauthenticated()
    if (!key.startsWith('sk-or-'))
      return fail(400, 'key_invalid', 'Ключ OpenRouter должен начинаться с sk-or-')
    db.me = { ...db.me, key: { connected: true, last4: key.slice(-4) } }
    return HttpResponse.json(db.me.key)
  }),
  http.delete(url('/openrouter/key'), () => {
    if (!db.me) return unauthenticated()
    db.me = { ...db.me, key: { connected: false, last4: null } }
    return new HttpResponse(null, { status: 204 })
  }),
  http.get(url('/conversations'), () => {
    if (!db.me) return unauthenticated()
    const list = [...db.conversations.values()].toSorted((a, b) => b.updated_at.localeCompare(a.updated_at))
    return HttpResponse.json(list)
  }),
  http.post(url('/conversations'), () => {
    if (!db.me) return unauthenticated()
    const c: Conversation = { id: newId('c'), title: 'Новый чат', updated_at: new Date().toISOString() }
    db.conversations.set(c.id, c)
    db.messages.set(c.id, [])
    return HttpResponse.json(c, { status: 201 })
  }),
  http.patch(url('/conversations/:id'), async ({ params, request }) => {
    const id = String(params.id)
    if (!owned(id)) return fail(404, 'not_found', 'Чат не найден')
    const { title } = (await request.json()) as { title: string }
    return HttpResponse.json(touch(id, title))
  }),
  http.delete(url('/conversations/:id'), ({ params }) => {
    const id = String(params.id)
    if (!owned(id)) return fail(404, 'not_found', 'Чат не найден')
    db.conversations.delete(id)
    db.messages.delete(id)
    return new HttpResponse(null, { status: 204 })
  }),
  http.get(url('/conversations/:id/messages'), ({ params }) => {
    const id = String(params.id)
    if (!owned(id)) return fail(404, 'not_found', 'Чат не найден')
    return HttpResponse.json(db.messages.get(id) ?? [])
  }),
  http.post(url('/conversations/:id/messages'), async ({ params, request }) => {
    const id = String(params.id)
    const question = await readQuestion(request)
    const refused = refuse(id, question)
    if (refused) return refused
    await delay(ASK_DELAY_MS)
    const r = answer(id, question)
    return 'code' in r ? fail(r.status, r.code, r.message) : HttpResponse.json(r)
  }),
  http.post(url('/conversations/:id/messages/stream'), async ({ params, request }) => {
    const id = String(params.id)
    const question = await readQuestion(request)
    const refused = refuse(id, question)
    if (refused) return refused
    const encoder = new TextEncoder()
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: AskEvent) => controller.enqueue(encoder.encode(JSON.stringify(event) + '\n'))
        for (const stage of STAGES) {
          send({ type: 'stage', stage })
          // oxlint-disable-next-line no-await-in-loop -- stages are paced one after another on purpose
          await delay(ASK_DELAY_MS / STAGES.length)
        }
        const r = answer(id, question)
        send(
          'code' in r
            ? { type: 'error', status: r.status, error: { code: r.code, message: r.message } }
            : { type: 'done', exchange: r },
        )
        controller.close()
      },
    })
    return new HttpResponse(body, { headers: { 'Content-Type': 'application/x-ndjson' } })
  }),
  http.put(url('/messages/:id/feedback'), async ({ params, request }) => {
    if (!db.me) return unauthenticated()
    const { rating } = (await request.json()) as { rating: Message['feedback'] }
    for (const list of db.messages.values()) {
      const m = list.find((x) => x.id === params.id)
      if (m) m.feedback = rating
    }
    return new HttpResponse(null, { status: 204 })
  }),
]
