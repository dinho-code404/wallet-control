import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { LiquidEdge, useLiquidHover } from './LiquidEdge'

export type GlassLevel = 1 | 2 | 3
export type GlassRadius = 'md' | 'card' | 'lg' | 'xl' | '2xl'
export type GlassPadding = 'none' | 'sm' | 'md' | 'lg'

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  level?: GlassLevel
  radius?: GlassRadius
  padding?: GlassPadding
  /** Top-light ribbon that makes the card feel like a physical pane. */
  sheen?: boolean
  /** Lift on hover with a distorted liquid edge. */
  interactive?: boolean
  /** Render a refractive liquid border on hover. */
  liquidEdge?: boolean
}

const levelClasses: Record<GlassLevel, string> = {
  1: 'glass-1',
  2: 'glass-2',
  3: 'glass-3',
}

const radiusClasses: Record<GlassRadius, string> = {
  md: 'rounded-md',
  card: 'rounded-card',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
}

const paddingClasses: Record<GlassPadding, string> = {
  none: '',
  sm: 'p-3 sm:p-4',
  md: 'p-3.5 sm:p-6',
  lg: 'p-4 sm:p-8',
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  {
    level = 2,
    radius = 'card',
    padding = 'md',
    sheen = true,
    interactive = false,
    liquidEdge = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const { hovered, hoverProps } = useLiquidHover()
  const showEdge = liquidEdge || interactive

  return (
    <div
      ref={ref}
      className={cn(
        levelClasses[level],
        radiusClasses[radius],
        paddingClasses[padding],
        sheen && 'glass-sheen',
        'overflow-hidden',
        interactive &&
          'group transition-[transform,box-shadow,border-color] duration-[560ms] ease-[var(--ease-snap)] will-change-transform hover:-translate-y-1 hover:scale-[1.008] hover:border-white/40 active:scale-[0.988]',
        className,
      )}
      {...(showEdge ? hoverProps : {})}
      {...props}
    >
      {children}
      {showEdge && hovered && <LiquidEdge radius="inherit" />}
    </div>
  )
})
