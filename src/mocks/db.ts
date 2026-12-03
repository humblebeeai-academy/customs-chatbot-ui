import type { Conversation, Me, Message } from '@/shared/api'

const SESSION_KEY = 'mock-session'

/** State of the mock backend. The session survives reloads like a cookie would; chats reset on reload. */
export const db = {
  get me(): Me | null {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Me) : null
  },
  set me(value: Me | null) {
    if (value) sessionStorage.setItem(SESSION_KEY, JSON.stringify(value))
    else sessionStorage.removeItem(SESSION_KEY)
  },
  pendingCode: '123456',
  conversations: new Map<string, Conversation>(),
  messages: new Map<string, Message[]>(),
}

export const demoUser: Me = {
  id: 'u_demo',
  email: 'demo@example.com',
  name: 'Демо пользователь',
  avatar_url: null,
  key: { connected: true, last4: 'a1b2' },
  csrf_token: 'mock-csrf',
}

let counter = 0
export const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}`

export function signIn(email = demoUser.email) {
  db.me = email === demoUser.email ? demoUser : { ...demoUser, email, name: null }
}

export function resetDb(signedIn = true) {
  db.me = null
  db.conversations.clear()
  db.messages.clear()
  if (signedIn) signIn()
}
