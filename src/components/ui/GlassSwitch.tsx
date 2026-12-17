import { motion } from 'framer-motion'
import { cn } from '../../lib/cn'

export interface GlassSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  hint?: string
  disabled?: boolean
  className?: string
}

export function GlassSwitch({
  checked,
  onChange,
  label,
  hint,
  disabled = false,
  className,
}: GlassSwitchProps) {
  const control = (
    <span
      className={cn(
        'relative flex h-[26px] w-[46px] shrink-0 items-center rounded-full border p-[2px] transition-colors duration-300',
        checked
          ? 'border-white/25 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2),0_0_22px_-4px_rgb(var(--c-accent)/0.7)]'
          : 'glass-3',
      )}
      style={checked ? { backgroundImage: 'var(--grad-primary)' } : undefined}
      aria-hidden="true"
    >
      <motion.span
        className="size-[22px] rounded-full bg-white shadow-[0_2px_6px_rgba(2,6,23,0.35),inset_0_1px_0_rgba(255,255,255,1)]"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 480, damping: 32 }}
      />
    </span>
  )

  if (!label) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={hint ?? 'Toggle'}
        title={hint}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn('rounded-full transition-opacity disabled:opacity-40', className)}
      >
        {control}
      </button>
    )
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full items-center justify-between gap-4 rounded-md text-left transition-opacity disabled:opacity-40',
        className,
      )}
    >
      <span className="min-w-0">
        <span className="block text-[13px] font-semibold text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{hint}</span>}
      </span>
      {control}
    </button>
  )
}
