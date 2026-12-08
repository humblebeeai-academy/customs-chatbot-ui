import { createBrowserRouter, type RouteObject } from 'react-router'
import { FullPageLoader, PublicOnly, RequireAuth, RequireKey, RequireName, SignInPage } from '@/features/auth'
import { LEGAL_DOCS, legalPath, loadLegalPage } from '@/features/legal'
import { RouteErrorPage } from './pages/RouteErrorPage'

// Route-level splitting: the sign-in page loads only the shell, not the chat UI.
const chat = () => import('@/features/chat').then((m) => ({ Component: m.ChatPage }))

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    HydrateFallback: FullPageLoader, // shown while the first lazy route loads
    children: [
      // public for everyone, signed in or not
      ...LEGAL_DOCS.map((doc) => ({
        path: legalPath(doc),
        lazy: () => loadLegalPage().then(({ LegalPage }) => ({ element: <LegalPage doc={doc} /> })),
      })),
      {
        element: <PublicOnly />,
        children: [
          { path: 'sign-in', element: <SignInPage /> }, // in the entry chunk: it is the first screen for new users
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'welcome',
            lazy: () => import('@/features/auth/WelcomePage').then((m) => ({ Component: m.WelcomePage })),
          },
          {
            element: <RequireName />,
            children: [
              {
                path: 'connect',
                lazy: () => import('@/features/key').then((m) => ({ Component: m.ConnectKeyPage })),
              },
              {
                path: '/',
                lazy: () => import('./layout/AppLayout').then((m) => ({ Component: m.AppLayout })),
                children: [
                  {
                    element: <RequireKey />,
                    children: [
                      { index: true, lazy: chat },
                      { path: 'c/:conversationId', lazy: chat },
                    ],
                  },
                  {
                    path: 'settings',
                    lazy: () => import('@/features/settings').then((m) => ({ Component: m.SettingsPage })),
                  },
                  {
                    path: '*',
                    lazy: () => import('./pages/NotFoundPage').then((m) => ({ Component: m.NotFoundPage })),
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
