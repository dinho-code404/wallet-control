import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  body: string
  action?: ReactNode
}

export function EmptyState({ icon: Icon, title, body, action }: EmptyStateProps) {
  return (
    <GlassCard level={2} padding="lg" className="relative overflow-hidden">
      <div className="flex flex-col items-center gap-3 px-2 py-6 text-center">
        <span className="grid size-12 place-items-center rounded-2xl border border-hairline bg-[rgb(var(--ink)/0.05)] text-ink-faint">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-base font-semibold text-ink">{title}</p>
          <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-ink-muted">{body}</p>
        </div>
        {action}
      </div>
    </GlassCard>
  )
}
