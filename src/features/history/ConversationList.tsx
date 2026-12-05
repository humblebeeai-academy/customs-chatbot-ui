import { MessagesSquare, Search } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useMatch } from 'react-router'
import type { Conversation } from '@/shared/api'
import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/input'
import { Skeleton } from '@/shared/ui/skeleton'
import { useConversations, useRenameConversation } from './api'
import { groupByDay } from './groups'
import { RenameField } from './RenameField'

const RowActions = lazy(() => import('./RowActions'))

function Row({ c, onNavigate }: { c: Conversation; onNavigate?: () => void }) {
  const current = useMatch('/c/:conversationId')?.params.conversationId === c.id
  const [renaming, setRenaming] = useState(false)
  const rename = useRenameConversation()

  if (renaming)
    return (
      <RenameField
        initial={c.title}
        onDone={(title) => {
          setRenaming(false)
          if (title && title !== c.title) rename.mutate({ id: c.id, title })
        }}
      />
    )

  return (
    <div className="group/row relative">
      <NavLink
        to={`/c/${c.id}`}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            'hover:bg-muted focus-visible:ring-ring/50 flex min-h-9 items-center rounded-md py-1.5 pr-9 pl-2 text-sm outline-none focus-visible:ring-3',
            isActive && 'bg-muted font-medium',
          )
        }
      >
        <span className="truncate">{c.title}</span>
      </NavLink>
      {/* ponytail: absolutely positioned, so no layout shift while it loads after the list */}
      <Suspense>
        <RowActions c={c} current={current} onRename={() => setRenaming(true)} />
      </Suspense>
    </div>
  )
}

export function ConversationList({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation()
  const conversations = useConversations()
  const [query, setQuery] = useState('')

  if (conversations.isPending)
    return (
      <div className="space-y-2 px-2" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-7" />
        ))}
      </div>
    )
  if (conversations.isError) return <p className="text-destructive px-2 text-sm">{t('history.loadFailed')}</p>
  if (conversations.data.length === 0)
    return (
      <div className="text-muted-foreground flex flex-col gap-2 px-2 pt-1 text-sm text-pretty">
        <MessagesSquare aria-hidden className="size-5" />
        <p>{t('nav.historyEmpty')}</p>
      </div>
    )

  // ponytail: titles only, filtered in the browser; search message text on the server if titles prove too thin
  const needle = query.trim().toLocaleLowerCase('ru')
  const found = conversations.data.filter((c) => c.title.toLocaleLowerCase('ru').includes(needle))

  return (
    <div className="space-y-4">
      <div className="relative px-2">
        <Search
          aria-hidden
          className="text-muted-foreground pointer-events-none absolute top-2 left-4.5 size-4"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
          aria-label={t('history.search')}
          placeholder={t('history.search')}
          className="pl-8"
        />
      </div>
      {found.length === 0 && (
        <output className="text-muted-foreground block px-2 text-sm">{t('history.notFound')}</output>
      )}
      {groupByDay(found).map((g) => (
        <section key={g.key} aria-labelledby={`history-${g.key}`}>
          <h3 id={`history-${g.key}`} className="text-muted-foreground px-2 pb-1 text-xs font-medium">
            {t(`history.groups.${g.key}`)}
          </h3>
          <ul>
            {g.items.map((c) => (
              <li key={c.id}>
                <Row c={c} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
