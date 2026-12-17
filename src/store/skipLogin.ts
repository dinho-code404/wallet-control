import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SkipLoginState {
  skipped: boolean
  setSkipped: (value: boolean) => void
}

/** Lets the user keep using the app locally even when cloud sync is configured. */
export const useSkipLoginStore = create<SkipLoginState>()(
  persist(
    (set) => ({
      skipped: false,
      setSkipped: (skipped) => set({ skipped }),
    }),
    { name: 'hamyon-skip-login', version: 1 },
  ),
)
