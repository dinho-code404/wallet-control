import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface PickerOption {
  id: string
  label: string
  icon?: LucideIcon
  color?: string
}

interface ChipPickerProps {
  options: PickerOption[]
  value: string
  onChange: (id: string) => void
  label: string
  columns?: 2 | 3
}

export function ChipPicker({ options, value, onChange, label, columns = 3 }: ChipPickerProps) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-[13px] font-semibold text-ink-soft" id={`${label}-label`}>
        {label}
      </p>
      <div
        role="radiogroup"
        aria-label={label}
        className={cn('grid gap-1.5', columns === 2 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3')}
      >
        {options.map((option) => {
          const Icon = option.icon
          const active = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.id)}
              className={cn(
                'jelly flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[12px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]',
                active
                  ? 'border-[rgb(var(--ring)/0.5)] bg-[rgb(var(--ring)/0.14)] text-ink'
                  : 'border-hairline bg-white/[0.04] text-ink-muted hover:text-ink-soft',
              )}
            >
              {option.color && (
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: option.color }}
                  aria-hidden="true"
                />
              )}
              {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
              <span className="truncate">{option.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
