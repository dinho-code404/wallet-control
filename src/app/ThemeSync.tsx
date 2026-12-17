import { useEffect } from 'react'
import { useSettingsStore } from '../store/settings'

/** Keeps <html> data attributes and the browser chrome color in sync with the store. */
export function ThemeSync() {
  const theme = useSettingsStore((state) => state.theme)
  const reduceTransparency = useSettingsStore((state) => state.reduceTransparency)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.dataset.reduceTransparency = String(reduceTransparency)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'light' ? '#eef5ee' : '#0a120c')
  }, [theme, reduceTransparency])

  return null
}
