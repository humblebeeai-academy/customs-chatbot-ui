import type { Citation, ErrorCode, Message, Sentence } from '@/shared/api'
import { citations } from './citations'

/** What the mock backend replies to a question. Trigger words let every UI state be reached by typing. */
export type Reply =
  | { kind: 'answered'; sentences: Sentence[] }
  | { kind: 'clarification_needed'; text: string }
  | { kind: 'not_found'; text: string }
  | { kind: 'error'; status: number; code: ErrorCode; message: string }

const C = citations
const ANSWERS: { match: RegExp; sentences: Sentence[] }[] = [
  {
    match: /преференц/i,
    sentences: [
      {
        text: 'Тарифные преференции предоставляются в виде освобождения от уплаты таможенных пошлин, снижения их ставок или установления квот на преференциальный ввоз (вывоз) товаров.',
        citation_ids: [C['lex-2876352/main/st-300'].id],
      },
    ],
  },
  {
    match: /режим/i,
    sentences: [
      {
        text: 'Уполномоченное лицо вправе выбрать любой таможенный режим или изменить его на другой независимо от характера, количества, страны происхождения или назначения товаров.',
        citation_ids: [C['lex-2876352/main/st-26'].id],
      },
      {
        text: 'Выбранный режим заявляется декларантом в таможенной декларации.',
        citation_ids: [C['lex-2876352/main/st-26'].id],
      },
    ],
  },
  {
    match: /беспошлин/i,
    sentences: [
      {
        text: 'Нормы беспошлинного ввоза для личных нужд: авиатранспортом — 1000 долларов США; железнодорожным и речным транспортом — 500 долларов США; через автомобильные пункты пропуска — 300 долларов США.',
        citation_ids: [C['lex-7484114/main/p-1'].id],
      },
      {
        text: 'Тарифные преференции предоставляются в виде освобождения от уплаты пошлин или снижения их ставок, например на 50 % на срок до 3 лет.',
        citation_ids: [C['lex-2876352/main/st-300'].id],
      },
    ],
  },
  {
    match: /валют/i,
    sentences: [
      {
        text: 'Физические лица могут вывозить наличные валютные средства без ограничений в пределах суммы, не превышающей в эквиваленте 100 000 000 сумов.',
        citation_ids: [C['lex-3540206/pril-1/p-5'].id],
      },
    ],
  },
]

const DEFAULT: Sentence[] = [
  {
    text: 'Таможенный осмотр проводится путем внешнего визуального осмотра товаров и транспортных средств без вскрытия упаковки и нарушения их целостности.',
    citation_ids: [C['lex-2876352/main/st-193'].id],
  },
  {
    text: 'Нормы беспошлинного ввоза товаров для личного пользования установлены отдельно для каждого вида транспорта.',
    citation_ids: [C['lex-7484114/main/p-1'].id, C['lex-2876352/main/st-300'].id],
  },
]

export function reply(question: string): Reply {
  const q = question.trim()
  if (/ошибка ключа/i.test(q))
    return { kind: 'error', status: 400, code: 'key_invalid', message: 'Ключ OpenRouter недействителен' }
  if (/нет баланса/i.test(q))
    return { kind: 'error', status: 402, code: 'key_no_credit', message: 'На ключе нет средств' }
  if (/лимит/i.test(q))
    return { kind: 'error', status: 429, code: 'rate_limited', message: 'Слишком много запросов' }
  if (/сбой/i.test(q))
    return { kind: 'error', status: 502, code: 'backend_error', message: 'Сервис временно недоступен' }
  if (/плов|погода/i.test(q))
    return { kind: 'not_found', text: 'В предоставленных документах ответ не найден.' }
  if (q.split(/\s+/).length < 3)
    return {
      kind: 'clarification_needed',
      text: 'Уточните, пожалуйста: речь идет о ввозе или вывозе товаров и каким видом транспорта?',
    }
  return { kind: 'answered', sentences: ANSWERS.find((a) => a.match.test(q))?.sentences ?? DEFAULT }
}

/** Citations in first-cited order, as the backend returns them. */
export function citedIn(sentences: Sentence[]): Citation[] {
  const ids = [...new Set(sentences.flatMap((s) => s.citation_ids))]
  return ids.map((id) => {
    const found = C[id as keyof typeof C]
    if (!found) throw new Error(`mock cites unknown пункт ${id}`)
    return found
  })
}

export function answerMessage(id: string, r: Exclude<Reply, { kind: 'error' }>, now: string): Message {
  const answered = r.kind === 'answered'
  return {
    id,
    role: 'assistant',
    created_at: now,
    status: r.kind,
    text: answered ? r.sentences.map((s) => s.text).join(' ') : r.text,
    sentences: answered ? r.sentences : [],
    citations: answered ? citedIn(r.sentences) : [],
    feedback: null,
  }
}
