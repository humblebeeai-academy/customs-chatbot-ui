import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark' | 'system'
export type ThemeValue = { theme: Theme; resolved: 'light' | 'dark'; setTheme: (theme: Theme) => void }

export const ThemeContext = createContext<ThemeValue | null>(null)

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used inside ThemeProvider')
  return value
}
