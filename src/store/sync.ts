import { create } from 'zustand'

export interface SyncState {
  /** ISO timestamp of the last successful push/pull. */
  lastSyncedAt: string | null
  syncing: boolean
  error: string | null
  setLastSyncedAt: (at: string | null) => void
  setSyncing: (value: boolean) => void
  setError: (value: string | null) => void
}

export const useSyncStore = create<SyncState>()((set) => ({
  lastSyncedAt: null,
  syncing: false,
  error: null,
  setLastSyncedAt: (lastSyncedAt) => set({ lastSyncedAt }),
  setSyncing: (syncing) => set({ syncing }),
  setError: (error) => set({ error }),
}))
