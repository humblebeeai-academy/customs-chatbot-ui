import { createBrowserRouter, type RouteObject } from 'react-router'
import { PublicOnly, RequireAuth, RequireKey } from '@/features/auth'
import { AppLayout } from './layout/AppLayout'
import { NotFoundPage } from './pages/NotFoundPage'
import { RouteErrorPage } from './pages/RouteErrorPage'

const chat = () => import('@/features/chat').then((m) => ({ Component: m.ChatPage }))

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <PublicOnly />,
        children: [
          {
            path: 'sign-in',
            lazy: () => import('@/features/auth/SignInPage').then((m) => ({ Component: m.SignInPage })),
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'connect',
            lazy: () => import('@/features/key').then((m) => ({ Component: m.ConnectKeyPage })),
          },
          {
            path: '/',
            element: <AppLayout />,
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
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
