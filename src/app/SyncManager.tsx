import { useEffect } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import { startSync, stopSync } from '../lib/sync'
import { useAuthStore } from '../store/auth'
import { useSkipLoginStore } from '../store/skipLogin'

/**
 * Boots auth once, then starts/stops cloud sync as the session changes.
 * No-ops entirely when Supabase env vars are absent (local-only mode).
 */
export function SyncManager() {
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)
  const userId = user?.id ?? null

  useEffect(() => {
    if (!isSupabaseConfigured) {
      useAuthStore.getState().init() // marks initialized for guard logic
      return
    }
    useAuthStore.getState().init()
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !initialized) return
    if (userId) {
      void startSync(userId)
      useSkipLoginStore.getState().setSkipped(false)
    } else {
      stopSync()
    }
    return () => stopSync()
    // Sync lifecycle depends on identity only, not on route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, initialized])

  return null
}
