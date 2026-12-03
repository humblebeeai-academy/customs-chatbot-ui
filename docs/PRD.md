# PRD: Customs Chatbot Assistant (frontend)

Version 0.2, 3 Dec 2026. Owner: Xayrullo Ro'zimatov. Status: draft for approval.

## 1. Problem

Lawyers, customs brokers and customs staff in Uzbekistan need fast answers to customs-law questions with the exact legal source. Today they search lex.uz by hand across 301 acts. The customs-rag backend already answers questions with citations to the exact пункт (test split: citation F1 0.68, status accuracy 0.84, 114 questions). It has no product UI: only a Streamlit demo for developers.

## 2. Goal

A professional, long-lived web app where a signed-in user asks a customs question and gets an answer in which every sentence links to the пункт it comes from, with the full legal text one click away.

Success for v1:

- A non-technical user signs in (Google or email code), connects an OpenRouter key and gets a cited answer within 3 minutes of first opening the app, without help.
- Every answered message shows its citations; every citation opens the пункт text, act title and lex.uz link.
- Clarification and not-found replies are clearly different from answers.
- Lighthouse accessibility 95+, no critical axe issues, works on a 375 px phone.

## 3. Users

| User                       | Need                                        | Notes                                      |
| -------------------------- | ------------------------------------------- | ------------------------------------------ |
| Lawyer                     | Exact пункт and act, to quote in a document | Reads the source text, not just the answer |
| Customs broker / declarant | Quick rule, amount, deadline, document list | Short questions, often on mobile           |
| Customs officer            | Check a procedure against the act in force  | Must see act status and date               |
| Admin (later)              | Manage users, see usage                     | Out of scope for v1                        |

Language: Russian only in v1, for the interface and the answers. All strings still go through i18n files so Uzbek can be added later without code changes.

## 4. Scope

### In v1

1. Sign in, two ways, both ending in an httpOnly session cookie set by our backend:
   - Google (OAuth).
   - Email with a one-time 6-digit code (no password): enter email, receive code, enter code. Codes expire in 10 minutes, 5 tries max.
2. Connect OpenRouter: OAuth PKCE "Connect" button, with paste-a-key fallback. Key is sent to the backend once and never kept in the browser.
3. Chat: ask, see a progress state, get an answer with numbered inline citations.
4. Source panel (Perplexity style): click a citation, see act title, пункт path, full text, act status (in force / repealed), date in force, lex.uz link, copy button.
5. Clarification reply: shows the question back and lets the user answer in the same thread.
6. Not-found reply: says so plainly and suggests rephrasing; never shows invented sources.
7. Conversation history in a sidebar: list, open, rename, delete (with confirmation), new chat.
8. Settings: theme (light/dark/system), key status (connected, last 4 characters, disconnect), sign out.
9. Feedback on an answer: thumbs up/down with an optional comment.
10. Legal disclaimer visible on first use and in the footer: information, not legal advice.
11. Responsive layout, keyboard navigation, screen-reader labels.

### Later (not v1)

- Uzbek and English interface, answers in Uzbek, Microsoft sign-in, admin panel, usage dashboard, export answer to DOCX/PDF, "as of date" questions, streaming tokens, file upload.

### Out of scope

- Any model call from the browser. The browser talks only to our backend.
- Payments or billing in the app (users pay OpenRouter directly).

## 5. User flows

1. **First visit**: landing page (what it does, disclaimer) > "Sign in with Google" or "Sign in with email" (enter email > enter the 6-digit code) > back in the app > "Connect OpenRouter" prompt > connected > empty chat with 4 example questions.
2. **Ask**: type question > send > progress ("searching documents", "checking sources", "writing answer") > answer with [1] [2] marks > click [1] > source panel opens.
3. **Clarify**: ask vague question > bot replies with a clarifying question (marked as such) > user answers > answer arrives in the same conversation.
4. **Not found**: bot says the documents do not answer it > tips to rephrase.
5. **Return**: sidebar shows past conversations > open one > full history with citations still clickable.
6. **Key problems**: key missing, invalid or out of credit > clear banner with a fix button, the question is kept in the input.

## 6. Screens

| Screen            | Main parts                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Landing / sign-in | Name "Customs Chatbot Assistant", product line, 3 short benefits, Google button, email-code form, disclaimer |
| Connect key       | Explain why, "Connect OpenRouter" button, "paste a key instead" link, link to OpenRouter pricing             |
| Chat              | Left: conversation list, new chat. Center: messages, input. Right: source panel (drawer on mobile)           |
| Settings          | Theme, key status, sign out, delete my data                                                                  |
| Errors            | 404, session expired, backend down                                                                           |

Layout reference: Perplexity (answer with numbered sources, sources one click away). Visual system: shadcn/ui, neutral palette, one accent colour, no gradients.

## 7. API contract the frontend needs (target backend v1)

The frontend is built against this contract with mocked responses (MSW) first; the backend is changed to match it afterwards.

```
GET    /api/v1/auth/google/login            -> 302 to Google
GET    /api/v1/auth/google/callback         -> sets session cookie, 302 to app
POST   /api/v1/auth/email/start   {email}        -> sends a 6-digit code (same reply whether or not the email exists)
POST   /api/v1/auth/email/verify  {email, code}  -> sets session cookie
POST   /api/v1/auth/logout
GET    /api/v1/me                           -> {id, email, name, avatar_url, key: {connected, last4} }

GET    /api/v1/openrouter/connect           -> 302 to OpenRouter PKCE
GET    /api/v1/openrouter/callback          -> stores encrypted key, 302 to app
PUT    /api/v1/openrouter/key   {key}       -> validates and stores
DELETE /api/v1/openrouter/key

GET    /api/v1/conversations                -> [{id, title, updated_at}]
POST   /api/v1/conversations                -> {id}
PATCH  /api/v1/conversations/{id} {title}
DELETE /api/v1/conversations/{id}
GET    /api/v1/conversations/{id}/messages  -> [Message]

POST   /api/v1/conversations/{id}/messages {question}
       -> {question: Message, answer: Message, conversation} (later: SSE progress events)

Full machine-readable contract: api/openapi.yaml (types are generated from it).

POST   /api/v1/messages/{id}/feedback {rating: up|down, comment?}

Message = {
  id, role: user|assistant, created_at,
  status: answered | not_found | clarification_needed,   (assistant only)
  text,                                                   (plain answer or the clarifying question)
  sentences: [{text, citation_ids: [string]}],
  citations: [{id, act_title, path, text, status: in_force|repealed, entry_into_force, source_url}]
}
Errors: {code, message} with codes: unauthenticated, code_invalid, code_expired, key_missing, key_invalid, key_no_credit, rate_limited, too_long, backend_error
```

Today the backend has only `POST /ask` and returns citations without the пункт text or act title; adding those is backend work after the frontend.

## 8. Non-functional requirements

- **Security**: no tokens or keys in localStorage; session in an httpOnly, Secure, SameSite=Lax cookie; CSRF token on writes; strict CSP; answer text rendered as text (no raw HTML).
- **Performance**: first load under 200 KB gzipped JS for the chat route; LCP under 2.5 s on 4G; route-level code splitting.
- **Accessibility**: WCAG 2.2 AA; focus rings; skip link; source panel traps focus and closes on Escape; `<html lang="ru">`.
- **Reliability**: every API error has a visible message and a retry; nothing lost on refresh mid-question (question stays in the input).
- **Maintainability**: TypeScript strict; API types generated from the backend OpenAPI schema; feature folders; files under 300 lines; lint, typecheck, unit and e2e tests in CI on every push.
- **Privacy**: no third-party analytics before consent; privacy-first analytics (Plausible or Umami) only if approved.

## 9. Known limits shown to users

- Interface and answers are in Russian; Uzbek questions are understood but answered in Russian.
- Covers 301 acts (290 in force); acts outside the corpus are "not found".
- Questions needing several acts at once are the weakest type.
- The bot may ask back on broad questions instead of giving an overview.

## 10. Tech stack

React 19 + TypeScript (strict) + Vite; React Router; TanStack Query; shadcn/ui + Tailwind CSS; native form validation (zod/mini only if a form outgrows it); react-i18next; openapi-typescript for API types; MSW for mocks; Vitest + Testing Library; Playwright; oxlint + Prettier; Docker (nginx serving static files); GitHub Actions.

## 11. Milestones

| #   | Milestone                   | Done when                                                                    |
| --- | --------------------------- | ---------------------------------------------------------------------------- |
| M1  | Project setup               | Repo builds, lints, tests in CI; design tokens, layout shell                 |
| M2  | Chat on mocks               | Ask, answer, citations, source panel, clarify, not-found, all on MSW         |
| M3  | Auth and key flows on mocks | Google and email-code sign-in, connect key, settings, errors                 |
| M4  | History and polish          | Sidebar, Russian strings in i18n files, dark mode, a11y and performance pass |
| M5  | Backend v1                  | Backend matches section 7; mocks switched off                                |
| M6  | Release                     | Docker images, deploy guide, user guide for executors                        |

## 12. Open questions

1. Who may sign in: anyone, or only an allow-list of emails? (default: anyone)
2. Logo: none yet; a simple text mark "Customs Chatbot Assistant" until one exists.
3. Email sending service for codes (SMTP of the company, or Resend / similar).
