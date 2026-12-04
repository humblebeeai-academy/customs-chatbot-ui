# Tickets

Source of truth for order of work. Each ticket: one branch, one reviewable change. Status: todo / doing / done.
Links: [PRD](PRD.md). Ticket IDs are stable; never reuse one.

## M1 Project setup

| ID    | Ticket                                    | Acceptance                                                                                                                                          | Status |
| ----- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| UI-01 | Scaffold Vite + React + TypeScript strict | `npm run dev`, `build`, `typecheck` pass; path alias `@/`                                                                                           | done   |
| UI-02 | Lint and format                           | oxlint (typescript, react, hooks, jsx-a11y, import, perf) + Prettier; `npm run lint` clean                                                          | done   |
| UI-03 | Tailwind + shadcn/ui + design tokens      | Light/dark tokens, one accent, Inter + JetBrains Mono, base components (button, input, dialog, sheet, tooltip, dropdown)                            | done   |
| UI-04 | Folder structure and conventions          | `src/app`, `src/features/*`, `src/shared/*`; README section on structure                                                                            | done   |
| UI-05 | Tests                                     | Vitest + Testing Library with one passing test; Playwright with one smoke test                                                                      | done   |
| UI-06 | CI                                        | GitHub Actions: install, lint, typecheck, unit, build, e2e on every push and PR                                                                     | done   |
| UI-07 | API layer                                 | openapi-typescript types from a committed `openapi.json`; typed fetch client with cookie credentials, CSRF header, error mapping to PRD error codes | done   |
| UI-08 | Mock server                               | MSW handlers for every PRD section 7 endpoint with realistic Russian fixtures; toggled by `VITE_USE_MOCKS`                                          | done   |
| UI-09 | App shell                                 | Router, three-column layout, responsive drawers under 900 px, skip link, error boundary, 404 page                                                   | done   |

## M2 Chat on mocks

| ID    | Ticket                    | Acceptance                                                                                                                                   | Status |
| ----- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| UI-10 | Message input             | Auto-grow textarea, Enter sends, Shift+Enter newline, 2000-char limit with counter, disabled while sending                                   | done   |
| UI-11 | Send and pending state    | TanStack mutation; optimistic user message; progress steps; retry on error keeps text                                                        | done   |
| UI-12 | Answer rendering          | Sentences grouped by shared citations, numbered marks [1] [2]; text only, no HTML                                                            | done   |
| UI-13 | Source panel              | Click mark opens panel: act title, path, full пункт text, status badge, date, lex.uz link, copy; focus trap, Escape closes; drawer on mobile | done   |
| UI-14 | Sources list under answer | Compact numbered list of cited пункты below each answer                                                                                      | done   |
| UI-15 | Clarification message     | Distinct style, label "needs clarification", reply goes to same conversation                                                                 | done   |
| UI-16 | Not-found message         | Distinct style, rephrase tips, no sources shown                                                                                              | done   |
| UI-17 | Empty state               | Welcome text and 4 example questions that send on click                                                                                      | done   |
| UI-18 | Feedback                  | Thumbs up/down, optional comment dialog, saved per message                                                                                   | done   |

## M3 Auth and key on mocks

| ID    | Ticket                        | Acceptance                                                                                            | Status |
| ----- | ----------------------------- | ----------------------------------------------------------------------------------------------------- | ------ |
| UI-20 | Session query and route guard | `/me` drives auth state; signed-out users go to landing; expired session shows a message              | done   |
| UI-21 | Landing and sign-in page      | Google button to backend login URL, benefits, disclaimer                                              | done   |
| UI-25 | Email code sign-in            | Email form, 6-digit code input (paste works), resend after 60 s, expired/invalid code messages        | done   |
| UI-22 | Connect key page              | OpenRouter connect button, paste-key form (format-checked, server validates), never stored in browser | done   |
| UI-23 | Key error banners             | key_missing / key_invalid / key_no_credit / rate_limited each show a clear fix                        | done   |
| UI-24 | Settings page                 | Theme, key status with last 4 chars, disconnect (confirm), sign out, delete my data (confirm)         | done   |

## M4 History and polish

| ID    | Ticket               | Acceptance                                                                                      | Status |
| ----- | -------------------- | ----------------------------------------------------------------------------------------------- | ------ |
| UI-30 | Conversation sidebar | List by last update, new chat, open, rename inline, delete with confirm                         | done   |
| UI-31 | Conversation page    | Loads history; citations clickable in old messages; URL `/c/:id`                                | done   |
| UI-32 | i18n                 | ru only in v1; every UI string in locale files so uz can be added later                         | done   |
| UI-33 | Theme                | Light, dark, system; no flash on load                                                           | done   |
| UI-34 | Accessibility pass   | axe clean on all pages; keyboard-only run of every flow in Playwright                           | done   |
| UI-35 | Performance pass     | Route splitting; chat route under 200 KB gzip; Lighthouse report before/after ([PERF](PERF.md)) | done   |
| UI-36 | Legal pages          | Disclaimer, privacy policy, terms; footer links                                                 | done   |

## M5 Backend v1 (in customs-rag repo)

| ID    | Ticket                    | Acceptance                                                                                                                                                 | Status |
| ----- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| BE-01 | Versioned API and schemas | `/api/v1/*` routes from PRD section 7; Pydantic models; OpenAPI exported for UI-07                                                                         | done   |
| BE-02 | Citations with text       | Message citations carry act title, пункт text, status, entry date; Russian act titles (7484114 is Uzbek Cyrillic); paths name the article, not only "п. 1" | part   |
| BE-03 | Google OAuth and sessions | Authlib login, users table, httpOnly session cookie, CSRF                                                                                                  | todo   |
| BE-08 | Email code sign-in        | 6-digit codes hashed, 10 min expiry, 5 tries, rate-limited per email and IP, sent via configured mail service                                              | part   |
| BE-04 | Per-user OpenRouter key   | PKCE connect + paste; encrypted at rest; used per request; never logged                                                                                    | done   |
| BE-05 | Conversations per user    | Tables for conversations, messages, feedback; owner checks on every route                                                                                  | done   |
| BE-06 | Rate limits and errors    | Per-user limits; error codes from PRD; CORS to the UI origin only                                                                                          | done   |
| BE-07 | Docker                    | API + Postgres compose with the database dump; health check hits the DB                                                                                    | part   |

## M6 Release

| ID    | Ticket                                | Acceptance                                                                         | Status |
| ----- | ------------------------------------- | ---------------------------------------------------------------------------------- | ------ |
| RL-01 | UI Docker image                       | Multi-stage build, nginx with CSP and cache headers                                | todo   |
| RL-02 | Deploy guide                          | Company server steps: Docker, HTTPS, domain, tunnel (ngrok or Cloudflare) for demo | todo   |
| RL-03 | User guide                            | For lawyers and customs staff: what it answers, reading citations, limits          | todo   |
| RL-04 | End-to-end check against real backend | Playwright flows pass with mocks off                                               | todo   |
