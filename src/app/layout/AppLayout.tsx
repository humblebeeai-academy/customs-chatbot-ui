import { Menu } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/shared/ui/sheet'
import { TooltipProvider } from '@/shared/ui/tooltip'
import { Brand } from '@/shared/ui/brand'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    // Tooltips are only used inside the app shell, so their code stays out of the sign-in page.
    <TooltipProvider delayDuration={300}>
      <div className="bg-background flex h-dvh overflow-hidden">
        <a
          href="#main"
          className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t('app.skipToContent')}
        </a>

        <aside className="bg-sidebar nav:block hidden w-68 shrink-0 border-r">
          <Sidebar />
        </aside>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="bg-sidebar w-72 p-0">
            <SheetTitle className="sr-only">{t('nav.history')}</SheetTitle>
            <Sidebar onNavigate={closeMenu} />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="nav:hidden flex h-14 shrink-0 items-center gap-2 border-b px-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuOpen(true)}
              aria-label={t('nav.openMenu')}
            >
              <Menu aria-hidden />
            </Button>
            <Brand />
          </header>
          <main id="main" tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}
