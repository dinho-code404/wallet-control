import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '../../lib/cn'
import { trackLiquidPointer, resetLiquidPointer } from '../../lib/liquid'
import { LiquidEdge, useLiquidHover } from './LiquidEdge'

export type GlassButtonVariant = 'primary' | 'glass' | 'ghost' | 'danger'
export type GlassButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant
  size?: GlassButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  /** Disable pointer glare / distorted edge. */
  plain?: boolean
}

const variantClasses: Record<GlassButtonVariant, string> = {
  primary: 'btn-primary text-white',
  glass: 'glass-3 text-ink hover:border-white/30',
  ghost: 'border border-transparent bg-transparent text-ink-soft hover:bg-white/[0.07] hover:text-ink',
  danger:
    'border border-rose-400/30 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-200',
}

const sizeClasses: Record<GlassButtonSize, string> = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-md',
  md: 'h-11 px-5 text-sm gap-2 rounded-md',
  lg: 'h-12 px-6 text-[15px] gap-2.5 rounded-lg',
  icon: 'size-11 rounded-md',
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  function GlassButton(
    {
      variant = 'glass',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      plain = false,
      className,
      children,
      disabled,
      style,
      onPointerMove,
      onPointerEnter,
      onPointerLeave,
      ...props
    },
    ref,
  ) {
    const { hovered, hoverProps } = useLiquidHover()
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        type={props.type ?? 'button'}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          'group relative inline-flex select-none items-center justify-center overflow-hidden font-semibold tracking-[-0.01em]',
          'transition-[transform,box-shadow,background-color,filter] duration-[480ms] ease-[var(--ease-snap)] will-change-transform',
          'hover:scale-[1.015] active:scale-[0.94] disabled:pointer-events-none disabled:opacity-45',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.85)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]',
          variantClasses[variant],
          sizeClasses[size],
          !plain && 'liquid-surface',
          className,
        )}
        style={style}
        onPointerEnter={(event) => {
          hoverProps.onPointerEnter()
          onPointerEnter?.(event)
        }}
        onPointerMove={(event) => {
          if (!plain) trackLiquidPointer(event)
          onPointerMove?.(event)
        }}
        onPointerLeave={(event) => {
          if (!plain) resetLiquidPointer(event)
          hoverProps.onPointerLeave()
          onPointerLeave?.(event)
        }}
        {...props}
      >
        {loading ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon
        )}
        {children}
        {rightIcon}
        {!plain && variant !== 'ghost' && hovered && (
          <LiquidEdge radius="inherit" />
        )}
      </button>
    )
  },
)
