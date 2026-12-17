import { create } from 'zustand'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export interface AuthState {
  user: User | null
  initialized: boolean
  busy: boolean
  error: string | null
  init: () => void
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string) => Promise<string | null>
  signInWithGoogle: () => Promise<string | null>
  signOut: () => Promise<void>
  clearError: () => void
}

let initStarted = false

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  initialized: false,
  busy: false,
  error: null,

  init: () => {
    if (initStarted || !supabase) {
      if (!supabase) set({ initialized: true })
      return
    }
    initStarted = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        set({ user: data.session?.user ?? null, initialized: true })
      })
      .catch(() => {
        set({ user: null, initialized: true })
      })

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: session?.user ?? null, initialized: true, busy: false, error: null })
    })
  },

  signIn: async (email, password) => {
    if (!supabase) return 'not-configured'
    set({ busy: true, error: null })
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    set({ busy: false })
    return error ? error.message : null
  },

  signUp: async (email, password) => {
    if (!supabase) return 'not-configured'
    set({ busy: true, error: null })
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })
    set({ busy: false })
    if (error) return error.message
    // When email confirmation is disabled a session comes back immediately.
    if (data.session?.user) set({ user: data.session.user })
    return null
  },

  signInWithGoogle: async () => {
    if (!supabase) return 'not-configured'
    set({ busy: true, error: null })
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/login` },
    })
    if (error) set({ busy: false })
    return error ? error.message : null
  },

  signOut: async () => {
    if (!supabase) return
    set({ busy: true })
    await supabase.auth.signOut().catch(() => undefined)
    set({ user: null, busy: false, error: null })
  },

  clearError: () => {
    if (get().error) set({ error: null })
  },
}))
