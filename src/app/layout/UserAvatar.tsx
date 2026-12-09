import { useUser } from '@/features/auth'
import { cn } from '@/shared/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'

/** The signed-in user's photo, or their first letter when there is none. */
export function UserAvatar({ className }: { className?: string }) {
  const me = useUser()
  return (
    <Avatar className={cn('size-7', className)}>
      {me.avatar_url && <AvatarImage src={me.avatar_url} alt="" />}
      <AvatarFallback className="bg-brand-muted text-brand text-xs font-medium">
        {(me.name ?? me.email).charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )
}
