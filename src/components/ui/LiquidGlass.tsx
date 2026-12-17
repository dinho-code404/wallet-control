import {
  useCallback,
  useId,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { useReducedMotion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { displacementMap } from './liquid-glass/maps'

export interface LiquidGlassProps {
  children: ReactNode
  className?: string
  /** Corner radius in px (or any CSS length) for the glass body. */
  cornerRadius?: number | string
  /** Strength of the edge refraction. */
  displacementScale?: number
  /** Extra frost beyond the base blur. */
  blurAmount?: number
  saturation?: number
  /** Chromatic aberration at the edges. */
  aberrationIntensity?: number
  /** How much the glass leans towards the pointer. 0 disables it. */
  elasticity?: number
  padding?: string
  /**
   * Light surfaces need a softer refraction and a darker rim.
   * Pass `true` when the glass sits on a pale backdrop.
   */
  overLight?: boolean
  onClick?: () => void
  style?: CSSProperties
}

const ACTIVATION_ZONE = 180

/**
 * Refracting liquid-glass surface.
 *
 * Recreates Apple's edge-bending glass with an SVG displacement map applied to
 * a `backdrop-filter` layer, plus an elastic lean towards the pointer.
 * Technique adapted from liquid-glass-react (MIT, Max Rovensky):
 * https://github.com/rdev/liquid-glass-react
 *
 * Fallbacks: `prefers-reduced-motion` removes the elastic lean,
 * `data-reduce-transparency="true"` swaps the filter for a solid surface.
 */
export function LiquidGlass({
  children,
  className,
  cornerRadius = 22,
  displacementScale = 48,
  blurAmount = 0.045,
  saturation = 165,
  aberrationIntensity = 2,
  elasticity = 0.16,
  padding = '10px 16px',
  overLight = false,
  onClick,
  style,
}: LiquidGlassProps) {
  const rawId = useId()
  const filterId = `liquid-filter-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const rootRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const resetLean = useCallback(() => {
    const node = rootRef.current
    if (!node) return
    node.style.setProperty('--lg-x', '0px')
    node.style.setProperty('--lg-y', '0px')
    node.style.setProperty('--lg-sx', '1')
    node.style.setProperty('--lg-sy', '1')
  }, [])

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reduceMotion) return
      const node = rootRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const deltaX = event.clientX - centerX
      const deltaY = event.clientY - centerY

      const edgeDistanceX = Math.max(0, Math.abs(deltaX) - rect.width / 2)
      const edgeDistanceY = Math.max(0, Math.abs(deltaY) - rect.height / 2)
      const edgeDistance = Math.hypot(edgeDistanceX, edgeDistanceY)
      if (edgeDistance > ACTIVATION_ZONE) return

      const fade = 1 - edgeDistance / ACTIVATION_ZONE
      const centerDistance = Math.hypot(deltaX, deltaY)
      const nx = centerDistance === 0 ? 0 : deltaX / centerDistance
      const ny = centerDistance === 0 ? 0 : deltaY / centerDistance

      const stretch = Math.min(centerDistance / 320, 1) * elasticity * fade
      const scaleX = 1 + Math.abs(nx) * stretch * 0.32 - Math.abs(ny) * stretch * 0.16
      const scaleY = 1 + Math.abs(ny) * stretch * 0.32 - Math.abs(nx) * stretch * 0.16

      node.style.setProperty('--lg-x', `${deltaX * elasticity * 0.16 * fade}px`)
      node.style.setProperty('--lg-y', `${deltaY * elasticity * 0.16 * fade}px`)
      node.style.setProperty('--lg-sx', `${Math.max(0.9, scaleX)}`)
      node.style.setProperty('--lg-sy', `${Math.max(0.9, scaleY)}`)
      node.style.setProperty('--lg-angle', `${135 + nx * 32}deg`)
    },
    [elasticity, reduceMotion],
  )

  const radius = typeof cornerRadius === 'number' ? `${cornerRadius}px` : cornerRadius
  const edgeDisplacement = overLight ? displacementScale * 0.5 : displacementScale
  const warpStyle: CSSProperties = {
    filter: `url(#${filterId})`,
    backdropFilter: `blur(${(overLight ? 10 : 14) + blurAmount * 32}px) saturate(${saturation}%)`,
    WebkitBackdropFilter: `blur(${(overLight ? 10 : 14) + blurAmount * 32}px) saturate(${saturation}%)`,
  }

  return (
    <div
      ref={rootRef}
      data-liquid-glass=""
      className={cn('liquid-glass', onClick && 'liquid-glass--interactive', className)}
      style={{ borderRadius: radius, ...style }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetLean}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onClick()
              }
            }
          : undefined
      }
    >
      <svg className="absolute h-0 w-0" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id={filterId}
            x="-35%"
            y="-35%"
            width="170%"
            height="170%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              x="0"
              y="0"
              width="100%"
              height="100%"
              result="DISPLACEMENT_MAP"
              href={displacementMap}
              preserveAspectRatio="xMidYMid slice"
            />
            <feColorMatrix
              in="DISPLACEMENT_MAP"
              type="matrix"
              values="0.3 0.3 0.3 0 0
                      0.3 0.3 0.3 0 0
                      0.3 0.3 0.3 0 0
                      0 0 0 1 0"
              result="EDGE_INTENSITY"
            />
            <feComponentTransfer in="EDGE_INTENSITY" result="EDGE_MASK">
              <feFuncA type="discrete" tableValues={`0 ${aberrationIntensity * 0.05} 1`} />
            </feComponentTransfer>

            <feOffset in="SourceGraphic" dx="0" dy="0" result="CENTER_ORIGINAL" />

            <feDisplacementMap
              in="SourceGraphic"
              in2="DISPLACEMENT_MAP"
              scale={edgeDisplacement * -1}
              xChannelSelector="R"
              yChannelSelector="B"
              result="RED_DISPLACED"
            />
            <feColorMatrix
              in="RED_DISPLACED"
              type="matrix"
              values="1 0 0 0 0
                      0 0 0 0 0
                      0 0 0 0 0
                      0 0 0 1 0"
              result="RED_CHANNEL"
            />

            <feDisplacementMap
              in="SourceGraphic"
              in2="DISPLACEMENT_MAP"
              scale={edgeDisplacement * (-1 - aberrationIntensity * 0.05)}
              xChannelSelector="R"
              yChannelSelector="B"
              result="GREEN_DISPLACED"
            />
            <feColorMatrix
              in="GREEN_DISPLACED"
              type="matrix"
              values="0 0 0 0 0
                      0 1 0 0 0
                      0 0 0 0 0
                      0 0 0 1 0"
              result="GREEN_CHANNEL"
            />

            <feDisplacementMap
              in="SourceGraphic"
              in2="DISPLACEMENT_MAP"
              scale={edgeDisplacement * (-1 - aberrationIntensity * 0.1)}
              xChannelSelector="R"
              yChannelSelector="B"
              result="BLUE_DISPLACED"
            />
            <feColorMatrix
              in="BLUE_DISPLACED"
              type="matrix"
              values="0 0 0 0 0
                      0 0 0 0 0
                      0 0 1 0 0
                      0 0 0 1 0"
              result="BLUE_CHANNEL"
            />

            <feBlend in="GREEN_CHANNEL" in2="BLUE_CHANNEL" mode="screen" result="GB_COMBINED" />
            <feBlend in="RED_CHANNEL" in2="GB_COMBINED" mode="screen" result="RGB_COMBINED" />
            <feGaussianBlur
              in="RGB_COMBINED"
              stdDeviation={Math.max(0.1, 0.5 - aberrationIntensity * 0.1)}
              result="ABERRATED_BLURRED"
            />
            <feComposite in="ABERRATED_BLURRED" in2="EDGE_MASK" operator="in" result="EDGE_ABERRATION" />

            <feComponentTransfer in="EDGE_MASK" result="INVERTED_MASK">
              <feFuncA type="table" tableValues="1 0" />
            </feComponentTransfer>
            <feComposite in="CENTER_ORIGINAL" in2="INVERTED_MASK" operator="in" result="CENTER_CLEAN" />
            <feComposite in="EDGE_ABERRATION" in2="CENTER_CLEAN" operator="over" />
          </filter>
        </defs>
      </svg>

      <div className="liquid-glass__body" style={{ borderRadius: radius, padding }}>
        <span className="liquid-glass__warp" style={warpStyle} aria-hidden="true" />
        <span className="liquid-glass__tint" aria-hidden="true" />
        <span className="liquid-glass__sheen" aria-hidden="true" />
        <span className="liquid-glass__ring" aria-hidden="true" />
        <div className="relative z-[1]">{children}</div>
      </div>
    </div>
  )
}
