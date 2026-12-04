# Customs Chatbot Assistant (web)

Web app for asking questions about Uzbekistan customs law and getting answers where every sentence links to the пункт of the act it comes from. Talks only to the customs-rag backend. Product scope: [docs/PRD.md](docs/PRD.md). Work order: [docs/TICKETS.md](docs/TICKETS.md).

## Run

```bash
npm install
npm run dev          # http://localhost:5173, /api proxied to the backend on :8000 (API_PROXY_TARGET to change)
npm run dev:mock     # same, but the mock API in src/mocks answers instead; no backend needed
```

The backend is the customs-rag repo: `uvicorn app.main:app` with `APP_ENV=dev`, where sign-in codes are printed to its log.

| Script                    | Does                                                            |
| ------------------------- | --------------------------------------------------------------- |
| `dev`                     | Dev server against the real backend                             |
| `dev:mock`                | Dev server with the mock API                                    |
| `build`                   | Typecheck and production build to `dist/`                       |
| `typecheck`               | TypeScript only                                                 |
| `lint`                    | oxlint, warnings fail                                           |
| `format` / `format:check` | Prettier                                                        |
| `test` / `test:e2e`       | Vitest / Playwright                                             |
| `api:types`               | Regenerate `src/shared/api/schema.d.ts` from `api/openapi.yaml` |

## Structure

```
api/openapi.yaml      API contract (PRD section 7); source of the generated types
src/
  main.tsx            entry
  app/                providers, router, layout shell, global styles
  features/<name>/    one folder per feature: components, hooks, api calls, tests
                      auth, chat, history, key, legal, settings
  shared/
    ui/               shadcn/ui components (owned code, edit freely)
    api/              typed client, error mapping, generated schema
    lib/              small pure helpers
    hooks/            generic hooks
    i18n/             translation setup and locale files (ru; add uz.ts + a switcher for Uzbek)
    config/           env access, constants
  mocks/              MSW handlers and fixtures
  test/               test setup
```

Rules:

- A feature imports from `shared/` and from another feature's `index.ts` only, never its internals.
- `shared/` never imports from `features/` or `app/`.
- No user-facing string in components: every string goes through `t()`.
- Files stay under 300 lines; components under about 150.
- Server state lives in TanStack Query; no global client store unless a feature needs one.
