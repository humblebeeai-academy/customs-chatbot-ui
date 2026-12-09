import { Menu, PanelLeftOpen, SquarePen } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { UserAvatar } from './UserAvatar'
import { Sheet, SheetContent, SheetTitle } from '@/shared/ui/sheet'
import { TooltipProvider } from '@/shared/ui/tooltip'
import { Brand } from '@/shared/ui/brand'
import { PanelButton } from './PanelButton'
import { Sidebar } from './Sidebar'
import { useSidebarCollapsed } from './use-sidebar'

export function AppLayout() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const [collapsed, toggle] = useSidebarCollapsed()
  const showRef = useRef<HTMLButtonElement>(null)
  const hideRef = useRef<HTMLButtonElement>(null)
  // the clicked button disappears with its panel; hand focus to the one that replaces it
  const toggleAndFocus = (target: 'show' | 'hide') => {
    toggle()
    requestAnimationFrame(() => (target === 'show' ? showRef : hideRef).current?.focus())
  }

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

        {!collapsed && (
          <aside className="bg-sidebar nav:block hidden w-68 shrink-0 border-r">
            <Sidebar onCollapse={() => toggleAndFocus('show')} collapseRef={hideRef} />
          </aside>
        )}

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="bg-sidebar w-72 p-0">
            <SheetTitle className="sr-only">{t('nav.history')}</SheetTitle>
            <Sidebar onNavigate={closeMenu} />
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className={cn('flex h-14 shrink-0 items-center gap-2 px-3', !collapsed && 'nav:hidden')}>
            <Button
              variant="ghost"
              size="icon"
              className="nav:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label={t('nav.openMenu')}
            >
              <Menu aria-hidden />
            </Button>
            <PanelButton
              ref={showRef}
              icon={PanelLeftOpen}
              label={t('nav.showSidebar')}
              onClick={() => toggleAndFocus('hide')}
              className="nav:inline-flex hidden"
            />
            <Brand />
            <Button asChild variant="ghost" size="icon" className="ml-auto" aria-label={t('nav.newChat')}>
              <Link to="/">
                <SquarePen aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="rounded-full"
              aria-label={t('nav.settings')}
            >
              <Link to="/settings">
                <UserAvatar />
              </Link>
            </Button>
          </header>
          <main id="main" tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
  )
}
