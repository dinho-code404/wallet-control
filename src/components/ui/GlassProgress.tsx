import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

export type GlassProgressTone = 'auto' | 'violet' | 'cyan' | 'emerald' | 'amber' | 'rose'

export interface GlassProgressProps {
  value: number
  max?: number
  label?: string
  tone?: GlassProgressTone
  showValue?: boolean
  size?: 'sm' | 'md'
  className?: string
}

const toneGradients: Record<Exclude<GlassProgressTone, 'auto'>, string> = {
  violet: 'linear-gradient(90deg, #3f704b, #a8d8b2)',
  cyan: 'linear-gradient(90deg, #2f7d5a, #8fe3bd)',
  emerald: 'linear-gradient(90deg, #2f7d4f, #86e0ae)',
  amber: 'linear-gradient(90deg, #a87b25, #e6cd8d)',
  rose: 'linear-gradient(90deg, #b6533f, #f0a58f)',
}

function resolveTone(value: number, max: number, tone: GlassProgressTone) {
  if (tone !== 'auto') return tone
  const ratio = max > 0 ? value / max : 0
  if (ratio >= 1) return 'rose'
  if (ratio >= 0.8) return 'amber'
  return 'violet'
}

export function GlassProgress({
  value,
  max = 100,
  label,
  tone = 'auto',
  showValue = true,
  size = 'md',
  className,
}: GlassProgressProps) {
  const safeMax = max > 0 ? max : 100
  const ratio = Math.max(0, value) / safeMax
  const percent = Math.min(100, Math.round(ratio * 1000) / 10)
  const resolvedTone = resolveTone(value, safeMax, tone)
  const isOver = ratio >= 1

  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-2 flex items-baseline justify-between gap-3">
          {label && <span className="text-[13px] font-medium text-ink-soft">{label}</span>}
          {showValue && (
            <span
              className={cn(
                'font-display text-xs font-semibold tabular-nums',
                isOver ? 'text-rose-500 dark:text-rose-300' : 'text-ink-muted',
              )}
            >
              {Math.round(ratio * 100)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label}
        className={cn(
          'glass-3 relative w-full overflow-hidden rounded-full',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        )}
      >
        <motion.div
          className="liquid-fill absolute inset-y-0 left-0 rounded-full"
          style={{ backgroundImage: toneGradients[resolvedTone] }}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ type: 'spring', stiffness: 110, damping: 20, restDelta: 0.1 }}
        />
      </div>
    </div>
  )
}
