import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  icon?: LucideIcon
  trailing?: ReactNode
  containerClassName?: string
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(function GlassInput(
  {
    label,
    hint,
    error,
    icon: Icon,
    trailing,
    containerClassName,
    className,
    id,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const message = error ?? hint

  return (
    <div className={cn('flex flex-col gap-2', containerClassName)}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-semibold text-ink-soft">
          {label}
        </label>
      )}

      <div
        className={cn(
          'glass-3 group flex h-12 items-center gap-2.5 rounded-sm px-4',
          'transition-[border-color,box-shadow] duration-300 ease-out',
          'focus-within:border-[rgb(var(--ring)/0.55)] focus-within:ring-2 focus-within:ring-[rgb(var(--ring)/0.28)]',
          error && 'border-rose-400/50 ring-1 ring-rose-400/30',
        )}
      >
        {Icon && (
          <Icon
            className={cn(
              'size-[18px] shrink-0 transition-colors duration-300',
              error ? 'text-rose-400' : 'text-ink-muted group-focus-within:text-ink-soft',
            )}
            aria-hidden="true"
          />
        )}

        <input
          ref={ref}
          id={inputId}
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent text-sm font-medium text-ink outline-none',
            'placeholder:font-normal placeholder:text-ink-faint',
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : ariaDescribedBy}
          {...props}
        />

        {trailing && <span className="shrink-0 text-ink-muted">{trailing}</span>}
      </div>

      {message && (
        <p
          id={messageId}
          className={cn('text-xs leading-relaxed', error ? 'text-rose-500 dark:text-rose-300' : 'text-ink-muted')}
        >
          {message}
        </p>
      )}
    </div>
  )
})
