import type { PointerEvent } from 'react'

/**
 * Writes the pointer position into --mx / --my CSS variables so any
 * `.liquid-surface` element can render a specular highlight under the cursor.
 */
export function trackLiquidPointer(event: PointerEvent<HTMLElement>): void {
  const element = event.currentTarget
  const rect = element.getBoundingClientRect()
  element.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  element.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

/** Resets the specular highlight back to the top-center resting position. */
export function resetLiquidPointer(event: PointerEvent<HTMLElement>): void {
  const element = event.currentTarget
  element.style.setProperty('--mx', '50%')
  element.style.setProperty('--my', '0%')
}
