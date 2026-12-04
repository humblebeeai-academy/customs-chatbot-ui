import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { type Theme, ThemeContext, type ThemeValue } from './use-theme'

const KEY = 'theme' // not sensitive: a display preference, safe in localStorage
const QUERY = '(prefers-color-scheme: dark)'

function stored(): Theme {
  const value = localStorage.getItem(KEY)
  return value === 'dark' || value === 'system' ? value : 'light' // light by default, not the OS setting
}

/** Applies the `dark` class on <html>. index.html sets it before first paint, so there is no flash. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(stored)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(QUERY).matches)

  useEffect(() => {
    const media = window.matchMedia(QUERY)
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const resolved = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved === 'dark')
    document.documentElement.style.colorScheme = resolved
  }, [resolved])

  const value = useMemo<ThemeValue>(
    () => ({
      theme,
      resolved,
      setTheme: (next) => {
        if (next === 'light') localStorage.removeItem(KEY)
        else localStorage.setItem(KEY, next)
        setThemeState(next)
      },
    }),
    [theme, resolved],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
