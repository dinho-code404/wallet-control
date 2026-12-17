import type { RealtimeChannel } from '@supabase/supabase-js'
import type { FinanceData, Goal } from '../data/finance'
import { supabase } from './supabase'
import { useFinanceStore } from '../store/finance'
import { useSettingsStore } from '../store/settings'
import { useSyncStore } from '../store/sync'
import { useAuthStore } from '../store/auth'

/**
 * Cross-device sync engine.
 *
 * One row per user in `public.user_finance` holds a JSON blob:
 * `{ finance: FinanceData, displayName: string }`.
 *
 * Conflict rule (v1): last write wins, compared by the row's `updated_at`.
 * Local edits are debounced and pushed; the row is also watched over
 * Realtime so edits on another device appear here within a second.
 * When Supabase env vars are absent the whole engine is a no-op and the
 * app runs purely on localStorage.
 */

const TABLE = 'user_finance'
const META_KEY = 'hamyon-sync-meta'

interface SyncBlob {
  finance: FinanceData
  displayName: string
  /** Account email at push time (shown only in the admin panel). */
  email?: string
}

interface RemoteRow {
  user_id: string
  data: SyncBlob
  updated_at: string
}

interface SyncMeta {
  seenUpdatedAt: string | null
}

function loadMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(META_KEY)
    if (!raw) return { seenUpdatedAt: null }
    const parsed = JSON.parse(raw) as SyncMeta
    return { seenUpdatedAt: parsed.seenUpdatedAt ?? null }
  } catch {
    return { seenUpdatedAt: null }
  }
}

function saveMeta(meta: SyncMeta): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta))
  } catch {
    // storage full/blocked — sync still works within the session
  }
  useSyncStore.getState().setLastSyncedAt(meta.seenUpdatedAt)
}

function isValidBlob(value: unknown): value is SyncBlob {
  if (typeof value !== 'object' || value === null) return false
  const blob = value as Partial<SyncBlob>
  const finance = blob.finance as Partial<FinanceData> | undefined
  if (!finance || typeof finance !== 'object') return false
  return (
    Array.isArray(finance.accounts) &&
    Array.isArray(finance.transactions) &&
    Array.isArray(finance.budgets) &&
    Array.isArray(finance.goals) &&
    Array.isArray(finance.templates)
  )
}

function currentBlob(): SyncBlob {
  const finance = useFinanceStore.getState()
  return {
    finance: {
      pools: finance.pools,
      accounts: finance.accounts,
      transactions: finance.transactions,
      budgets: finance.budgets,
      goals: finance.goals,
      templates: finance.templates,
    },
    displayName: useSettingsStore.getState().displayName,
    email: useAuthStore.getState().user?.email ?? undefined,
  }
}

let currentUserId: string | null = null
let channel: RealtimeChannel | null = null
let unsubscribeFinance: (() => void) | null = null
let pushTimer: number | null = null
let applyingRemote = false
let dirty = false
let syncing = false

async function fetchRemote(userId: string): Promise<RemoteRow | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from(TABLE)
    .select('user_id, data, updated_at')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  if (!data || !isValidBlob(data.data)) return null
  return data as RemoteRow
}

function applyRemote(row: RemoteRow): void {
  applyingRemote = true
  try {
    useFinanceStore.getState().replaceAll(row.data.finance)
    const name = row.data.displayName?.trim()
    if (name) useSettingsStore.getState().setDisplayName(name)
  } finally {
    applyingRemote = false
  }
  dirty = false
  saveMeta({ seenUpdatedAt: row.updated_at })
}


function mergeById<T extends { id: string }>(localArr: T[], remoteArr: T[]): T[] {
  const map = new Map<string, T>()
  for (const item of remoteArr) map.set(item.id, item)
  for (const item of localArr) map.set(item.id, item)
  return [...map.values()]
}

/**
 * Union-merge two blobs: entries present on either side survive
 * (same-id entries prefer local, goal progress takes the max).
 * Prevents one device from silently wiping another's offline edits.
 */
function mergeBlobs(local: SyncBlob, remote: SyncBlob): SyncBlob {
  const goals = new Map<string, Goal>()
  for (const g of remote.finance.goals) goals.set(g.id, g)
  for (const g of local.finance.goals) {
    const existing = goals.get(g.id)
    goals.set(g.id, existing ? { ...g, current: Math.max(g.current, existing.current) } : g)
  }
  return {
    finance: {
      pools: mergeById(local.finance.pools ?? [], remote.finance.pools ?? []),
      accounts: mergeById(local.finance.accounts, remote.finance.accounts),
      transactions: mergeById(local.finance.transactions, remote.finance.transactions),
      budgets: mergeById(local.finance.budgets, remote.finance.budgets),
      goals: [...goals.values()],
      templates: mergeById(local.finance.templates, remote.finance.templates),
    },
    displayName: local.displayName || remote.displayName,
    email: local.email ?? remote.email,
  }
}

function applyBlob(blob: SyncBlob, updatedAt: string): void {
  applyingRemote = true
  try {
    useFinanceStore.getState().replaceAll(blob.finance)
    if (blob.displayName) useSettingsStore.getState().setDisplayName(blob.displayName)
  } finally {
    applyingRemote = false
  }
  dirty = false
  saveMeta({ seenUpdatedAt: updatedAt })
}

async function pushNow(userId: string): Promise<void> {
  if (!supabase || syncing) return
  syncing = true
  useSyncStore.getState().setSyncing(true)
  try {
    // Conflict guard: if another device pushed since we last synced,
    // merge instead of overwriting their changes.
    let blob = currentBlob()
    const meta = loadMeta()
    const remote = await fetchRemote(userId).catch(() => null)
    if (remote && remote.updated_at !== meta.seenUpdatedAt) {
      blob = mergeBlobs(blob, remote.data)
      applyingRemote = true
      try {
        useFinanceStore.getState().replaceAll(blob.finance)
        if (blob.displayName) useSettingsStore.getState().setDisplayName(blob.displayName)
      } finally {
        applyingRemote = false
      }
    }
    const { data, error } = await supabase
      .from(TABLE)
      .upsert(
        { user_id: userId, data: blob, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' },
      )
      .select('updated_at')
      .single()
    if (error) throw error
    dirty = false
    saveMeta({ seenUpdatedAt: data.updated_at as string })
    useSyncStore.getState().setError(null)
  } catch (err) {
    useSyncStore.getState().setError(err instanceof Error ? err.message : 'sync-error')
  } finally {
    syncing = false
    useSyncStore.getState().setSyncing(false)
  }
}

function schedulePush(): void {
  if (pushTimer !== null) window.clearTimeout(pushTimer)
  pushTimer = window.setTimeout(() => {
    pushTimer = null
    if (currentUserId) void pushNow(currentUserId)
  }, 800)
}

/** Manual "sync now" from settings: push if dirty, otherwise pull newer remote. */
export async function syncNow(): Promise<void> {
  if (!supabase || !currentUserId) return
  if (dirty) {
    await pushNow(currentUserId)
    return
  }
  try {
    const remote = await fetchRemote(currentUserId)
    const meta = loadMeta()
    if (remote && remote.updated_at !== meta.seenUpdatedAt) {
      applyRemote(remote)
    }
  } catch (err) {
    useSyncStore.getState().setError(err instanceof Error ? err.message : 'sync-error')
  }
}

export async function startSync(userId: string): Promise<void> {
  if (!supabase) return
  // Already syncing for this user — restarting would break the Realtime channel.
  if (currentUserId === userId && (channel !== null || unsubscribeFinance !== null)) return
  stopSync()
  currentUserId = userId
  const meta = loadMeta()
  useSyncStore.getState().setLastSyncedAt(meta.seenUpdatedAt)

  // Initial pull / push
  try {
    const remote = await fetchRemote(userId)
    if (!remote) {
      await pushNow(userId)
    } else if (remote.updated_at !== meta.seenUpdatedAt) {
      // Unseen remote changes: union-merge with local data, then push the
      // merged result so no device loses offline edits.
      const merged = mergeBlobs(currentBlob(), remote.data)
      applyBlob(merged, remote.updated_at)
      await pushNow(userId)
    } else {
      saveMeta({ seenUpdatedAt: remote.updated_at })
    }
  } catch (err) {
    useSyncStore.getState().setError(err instanceof Error ? err.message : 'sync-error')
  }

  // Push local changes (debounced)
  unsubscribeFinance = useFinanceStore.subscribe((state, prev) => {
    if (applyingRemote) return
    const changed =
      state.transactions !== prev.transactions ||
      state.accounts !== prev.accounts ||
      state.budgets !== prev.budgets ||
      state.goals !== prev.goals ||
      state.templates !== prev.templates
    if (changed) {
      dirty = true
      schedulePush()
    }
  })

  // Realtime: apply other devices' writes
  channel = supabase
    .channel(`user-finance-${userId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: TABLE, filter: `user_id=eq.${userId}` },
      (payload) => {
        const row = payload.new as RemoteRow | undefined
        if (!row || !row.updated_at || !isValidBlob(row.data)) return
        const seen = loadMeta().seenUpdatedAt
        if (row.updated_at === seen) return // own echo
        if (dirty) {
          void pushNow(userId) // local unsynced edits win
          return
        }
        applyRemote(row)
      },
    )
    .subscribe()
}

export function stopSync(): void {
  if (pushTimer !== null) {
    window.clearTimeout(pushTimer)
    pushTimer = null
  }
  if (unsubscribeFinance) {
    unsubscribeFinance()
    unsubscribeFinance = null
  }
  if (channel && supabase) {
    void supabase.removeChannel(channel)
    channel = null
  }
  currentUserId = null
  dirty = false
  useSyncStore.getState().setSyncing(false)
}

export function getCurrentUserId(): string | null {
  return currentUserId
}

/**
 * Sign out without leaking data between accounts on a shared browser:
 * stops the sync engine first (so the wipe below can never be pushed),
 * signs out, then clears the local copy. The cloud row stays intact, so
 * signing back in with the same account restores everything.
 * No-op for local data when nobody is signed in.
 */
export async function signOutAndClearLocal(): Promise<void> {
  const wasSignedIn = useAuthStore.getState().user !== null
  stopSync()
  await useAuthStore.getState().signOut()
  if (!supabase || !wasSignedIn) return
  applyingRemote = true
  try {
    useFinanceStore.getState().resetAll()
    // Name is restored from the cloud on next sign-in; clearing it here
    // keeps one account's identity from leaking into another's session.
    useSettingsStore.getState().setDisplayName('')
  } finally {
    applyingRemote = false
  }
  dirty = false
  try {
    localStorage.removeItem(META_KEY)
  } catch {
    // ignore
  }
  useSyncStore.getState().setLastSyncedAt(null)
  useSyncStore.getState().setError(null)
}
