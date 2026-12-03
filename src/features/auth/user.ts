import { createContext, use } from 'react'
import type { Me } from '@/shared/api'

export const UserContext = createContext<Me | null>(null)

/** The signed-in user. Only pages behind RequireAuth render, so it is always set there. */
export function useUser(): Me {
  const me = use(UserContext)
  if (!me) throw new Error('useUser needs RequireAuth above it')
  return me
}
