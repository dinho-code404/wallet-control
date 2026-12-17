import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export type GlassChipTone = 'neutral' | 'blue' | 'violet' | 'cyan' | 'rose' | 'emerald' | 'amber'

export interface GlassChipProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: GlassChipTone
  dot?: boolean
  icon?: ReactNode
}

const toneClasses: Record<GlassChipTone, string> = {
  neutral: 'border-hairline bg-[rgb(var(--ink)/0.05)] text-ink-soft',
  blue: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  violet: 'border-lime-500/30 bg-lime-500/10 text-lime-700 dark:text-lime-200',
  cyan: 'border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-200',
  rose: 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-200',
  emerald: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200',
  amber: 'border-amber-400/40 bg-amber-500/10 text-amber-700 dark:text-amber-200',
}

const dotClasses: Record<GlassChipTone, string> = {
  neutral: 'bg-ink-muted',
  blue: 'bg-[#3f704b]',
  violet: 'bg-[#a8c96b]',
  cyan: 'bg-[#3fae8a]',
  rose: 'bg-[#d97757]',
  emerald: 'bg-[#4fae7a]',
  amber: 'bg-[#c9a84c]',
}

export function GlassChip({
  tone = 'neutral',
  dot = false,
  icon,
  className,
  children,
  ...props
}: GlassChipProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        'backdrop-blur-[6px]',
        toneClasses[tone],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dotClasses[tone])} aria-hidden="true" />}
      {icon}
      {children}
    </span>
  )
}
