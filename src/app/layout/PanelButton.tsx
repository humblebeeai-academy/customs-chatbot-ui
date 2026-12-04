import type { LucideIcon } from 'lucide-react'
import type { Ref } from 'react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip'
import { modKey } from './use-sidebar'

type Props = {
  icon: LucideIcon
  label: string
  onClick: () => void
  ref?: Ref<HTMLButtonElement>
  className?: string
}

/** Show/hide sidebar button with its shortcut in the tooltip. */
export function PanelButton({ icon: Icon, label, onClick, ref, className }: Props) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          ref={ref}
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-keyshortcuts="Control+B Meta+B"
          onClick={onClick}
          className={cn('text-muted-foreground', className)}
        >
          <Icon aria-hidden />
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {label} <kbd className="ml-1 font-sans opacity-70">{modKey}+B</kbd>
      </TooltipContent>
    </Tooltip>
  )
}
