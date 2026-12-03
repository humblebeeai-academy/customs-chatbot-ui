import { MessageSquarePlus, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { useUser } from '@/features/auth'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'
import { Brand } from '@/shared/ui/brand'
import { Button } from '@/shared/ui/button'

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation()
  const me = useUser()
  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <Brand />
      <Button asChild variant="outline" className="justify-start gap-2">
        <Link to="/" onClick={onNavigate}>
          <MessageSquarePlus aria-hidden />
          {t('nav.newChat')}
        </Link>
      </Button>
      <nav aria-label={t('nav.history')} className="min-h-0 flex-1">
        <h2 className="text-muted-foreground px-2 pb-2 text-xs font-medium">{t('nav.history')}</h2>
        <p className="text-muted-foreground px-2 text-sm">{t('nav.historyEmpty')}</p>
      </nav>
      <NavLink
        to="/settings"
        onClick={onNavigate}
        aria-label={`${t('nav.settings')}. ${t('nav.account', { email: me.email })}`}
        className={({ isActive }) =>
          cn(
            'hover:bg-muted focus-visible:ring-ring/50 flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm transition-colors outline-none focus-visible:ring-3',
            isActive && 'bg-muted',
          )
        }
      >
        <Avatar className="size-7">
          {me.avatar_url && <AvatarImage src={me.avatar_url} alt="" />}
          <AvatarFallback className="text-xs">{(me.name ?? me.email).charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1 truncate">{me.name ?? me.email}</span>
        <Settings aria-hidden className="text-muted-foreground size-4" />
      </NavLink>
    </div>
  )
}
