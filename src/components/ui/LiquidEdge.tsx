import { useId, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { cn } from '../../lib/cn'

interface LiquidEdgeProps {
  /** Border radius of the distorted edge. Defaults to the parent radius. */
  radius?: string
  className?: string
}

/**
 * A refractive, subtly wobbling edge rendered on hover.
 * Mounted only while hovered so the SVG turbulence animation never runs idle.
 */
export function LiquidEdge({ radius = 'inherit', className }: LiquidEdgeProps) {
  const rawId = useId()
  const filterId = `liquid-edge-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const reduceMotion = useReducedMotion()

  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-[420ms]',
        'group-hover:opacity-100 group-focus-visible:opacity-100',
        className,
      )}
    >
      <svg className="absolute h-0 w-0" focusable="false">
        <defs>
          <filter id={filterId} x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.034"
              numOctaves={2}
              seed={11}
              result="noise"
            >
              {!reduceMotion && (
                <animate
                  attributeName="baseFrequency"
                  dur="16s"
                  values="0.014 0.034;0.021 0.023;0.014 0.034"
                  repeatCount="indefinite"
                />
              )}
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={10}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
      <span
        className="absolute inset-0 border border-white/60"
        style={{ borderRadius: radius, filter: `url(#${filterId})` }}
      />
      <span
        className="absolute inset-[1px] border border-white/10"
        style={{ borderRadius: radius }}
      />
    </span>
  )
}

/** Tracks hover locally so heavy SVG filters mount only when they matter. */
export function useLiquidHover() {
  const [hovered, setHovered] = useState(false)
  return {
    hovered,
    hoverProps: {
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
    },
  }
}
