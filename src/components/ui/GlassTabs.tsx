import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface GlassTabItem {
  id: string
  label: string
  icon?: LucideIcon
  badge?: ReactNode
}

export interface GlassTabsProps {
  items: readonly GlassTabItem[]
  /** Controlled value. Omit for internal state. */
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
  label: string
  size?: 'sm' | 'md'
  className?: string
}

interface PillRect {
  left: number
  width: number
  height: number
  top: number
}

interface DragState {
  pointerId: number
  startX: number
  startLeft: number
  moved: boolean
}

const SNAP_TRANSITION =
  'transform 540ms var(--ease-snap), width 440ms var(--ease-snap), height 220ms ease, top 220ms ease'

/**
 * Segmented tabs with a draggable liquid pill.
 *
 * The pointer listeners live on the container, not the pill, so the active
 * button (which sits above the pill) can still start a drag. Pressing an
 * inactive tab behaves like a normal click; pressing the active tab and
 * moving horizontally drags the pill, then snaps to the nearest tab.
 */
export function GlassTabs({
  items,
  value,
  defaultValue,
  onChange,
  label,
  size = 'md',
  className,
}: GlassTabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.id ?? '')
  const selected = value ?? internalValue
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.id === selected),
  )

  const listRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const dragRef = useRef<DragState | null>(null)
  const dragLeftRef = useRef(0)
  const suppressClickRef = useRef(false)

  const [pill, setPill] = useState<PillRect>({ left: 0, width: 0, height: 0, top: 0 })
  const [ready, setReady] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [dragLeft, setDragLeft] = useState(0)
  const [landing, setLanding] = useState(false)
  const [hoverIndex, setHoverIndex] = useState(selectedIndex)

  const select = useCallback(
    (id: string) => {
      if (value === undefined) setInternalValue(id)
      onChange?.(id)
    },
    [value, onChange],
  )

  const measure = useCallback(() => {
    const list = listRef.current
    const active = tabRefs.current[selectedIndex]
    if (!list || !active) return

    const listRect = list.getBoundingClientRect()
    const activeRect = active.getBoundingClientRect()
    setPill({
      left: activeRect.left - listRect.left,
      width: activeRect.width,
      height: activeRect.height,
      top: activeRect.top - listRect.top,
    })
    setReady(true)
  }, [selectedIndex])

  useLayoutEffect(() => {
    measure()
  }, [measure, items.length])

  useEffect(() => {
    const list = listRef.current
    if (!list) return

    const observer = new ResizeObserver(measure)
    observer.observe(list)
    tabRefs.current.forEach((tab) => {
      if (tab) observer.observe(tab)
    })

    document.fonts?.ready.then(measure).catch(() => undefined)
    return () => observer.disconnect()
  }, [measure, items.length])

  function dragRange() {
    const list = listRef.current
    const first = tabRefs.current[0]
    const last = tabRefs.current[items.length - 1]
    if (!list || !first || !last) return { min: 0, max: 0 }

    const listRect = list.getBoundingClientRect()
    const firstRect = first.getBoundingClientRect()
    const lastRect = last.getBoundingClientRect()
    return {
      min: firstRect.left - listRect.left,
      max: lastRect.left - listRect.left + lastRect.width - pill.width,
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const target = event.target as HTMLElement
    const tab = target.closest<HTMLButtonElement>('[role="tab"]')
    const list = listRef.current
    if (!tab || !list) return

    const index = Number(tab.dataset.index)
    // Inactive tab: let the normal click switch instantly, no drag.
    if (index !== selectedIndex) return

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: pill.left,
      moved: false,
    }
    dragLeftRef.current = pill.left
    setDragLeft(pill.left)
    setHoverIndex(selectedIndex)
    setDragging(true)
    list.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || event.pointerId !== drag.pointerId) return

    const delta = event.clientX - drag.startX
    if (Math.abs(delta) > 3) drag.moved = true

    const { min, max } = dragRange()
    const nextLeft = Math.min(max, Math.max(min, drag.startLeft + delta))
    dragLeftRef.current = nextLeft
    setDragLeft(nextLeft)

    const list = listRef.current
    if (!list) return
    const listRect = list.getBoundingClientRect()
    const center = nextLeft + pill.width / 2
    let nearest = selectedIndex
    let nearestDistance = Number.POSITIVE_INFINITY
    tabRefs.current.forEach((tab, index) => {
      if (!tab) return
      const rect = tab.getBoundingClientRect()
      const tabCenter = rect.left - listRect.left + rect.width / 2
      const distance = Math.abs(tabCenter - center)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearest = index
      }
    })
    setHoverIndex(nearest)
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const drag = dragRef.current
    if (!drag) return
    dragRef.current = null

    const list = listRef.current
    if (list?.hasPointerCapture(event.pointerId)) {
      list.releasePointerCapture(event.pointerId)
    }
    setDragging(false)

    if (!drag.moved) {
      setDragLeft(pill.left)
      return
    }

    // A drag happened: swallow the click that browsers emit afterwards.
    suppressClickRef.current = true

    if (cancelled) {
      setDragLeft(pill.left)
      return
    }

    const currentCenter = dragLeftRef.current + pill.width / 2
    let nearestIndex = selectedIndex
    let nearestDistance = Number.POSITIVE_INFINITY

    tabRefs.current.forEach((tab, index) => {
      if (!tab || !list) return
      const listRect = list.getBoundingClientRect()
      const rect = tab.getBoundingClientRect()
      const center = rect.left - listRect.left + rect.width / 2
      const distance = Math.abs(center - currentCenter)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestIndex = index
      }
    })

    setLanding(true)
    window.setTimeout(() => setLanding(false), 560)

    if (nearestIndex !== selectedIndex) {
      const next = items[nearestIndex]
      if (next) select(next.id)
    } else {
      // Re-measure so the pill returns exactly to its resting spot.
      measure()
    }

    // Let the upcoming click fire and be ignored, then reset.
    window.setTimeout(() => {
      suppressClickRef.current = false
    }, 0)
  }

  function handleTabClick(id: string) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    select(id)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()

    let nextIndex = index
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % items.length
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + items.length) % items.length
    if (event.key === 'Home') nextIndex = 0
    if (event.key === 'End') nextIndex = items.length - 1

    const next = items[nextIndex]
    if (!next) return
    select(next.id)
    tabRefs.current[nextIndex]?.focus()
  }

  const pillLeft = dragging ? dragLeft : pill.left

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      aria-orientation="horizontal"
      className={cn(
        'glass-3 relative inline-flex select-none items-center gap-0.5 rounded-full p-1',
        size === 'sm' ? 'text-[12px]' : 'text-[13px]',
        className,
      )}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishDrag(event)}
      onPointerCancel={(event) => finishDrag(event, true)}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute z-0 rounded-full border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_22px_-10px_rgba(37,99,235,0.65)]"
        style={{
          left: 0,
          top: pill.top,
          width: pill.width,
          height: pill.height,
          opacity: ready ? 1 : 0,
          backgroundImage: 'var(--grad-primary)',
          transform: `translateX(${pillLeft}px)`,
          transition: dragging ? 'none' : SNAP_TRANSITION,
          scale: dragging ? '1.09 0.88' : '1 1',
          transformOrigin: 'center',
          willChange: 'transform, width',
          animation: landing ? 'pill-land 640ms var(--ease-snap)' : undefined,
        }}
      />

      {items.map((item, index) => {
        const active = item.id === selected
        const highlighted = dragging ? index === hoverIndex : active
        const Icon = item.icon
        return (
          <button
            key={item.id}
            ref={(element) => {
              tabRefs.current[index] = element
            }}
            type="button"
            role="tab"
            data-index={index}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => handleTabClick(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full font-semibold',
              'transition-colors duration-200 ease-out',
              size === 'sm' ? 'h-8 px-3' : 'h-9 px-4',
              highlighted ? 'text-white' : 'text-ink-muted hover:text-ink-soft',
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            <span>{item.label}</span>
            {item.badge}
          </button>
        )
      })}
    </div>
  )
}
