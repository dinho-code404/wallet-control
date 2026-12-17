import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CurrencyCode } from '../lib/format'

export type ThemeMode = 'dark' | 'light'

export interface SettingsState {
  theme: ThemeMode
  reduceTransparency: boolean
  displayName: string
  currency: CurrencyCode
  usdRate: number
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setReduceTransparency: (value: boolean) => void
  setDisplayName: (name: string) => void
  setCurrency: (currency: CurrencyCode) => void
  setUsdRate: (rate: number) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      reduceTransparency: false,
      displayName: '',
      currency: 'UZS',
      usdRate: 12700,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setReduceTransparency: (reduceTransparency) => set({ reduceTransparency }),
      setDisplayName: (displayName) => set({ displayName: displayName.trim() }),
      setCurrency: (currency) => set({ currency }),
      setUsdRate: (usdRate) => set({ usdRate: usdRate > 0 ? usdRate : 12700 }),
    }),
    {
      name: 'hamyon-settings',
      version: 1,
    },
  ),
)
