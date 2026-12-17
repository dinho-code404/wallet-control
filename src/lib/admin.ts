import type { FinanceData } from '../data/finance'
import { supabase } from './supabase'

/**
 * Admin access: a single designated Supabase Auth account.
 * The login form takes a short username; it is mapped to this internal
 * email before sign-in. The password never lives in the bundle — it is
 * verified by Supabase Auth. RLS grants this email read access to all rows
 * (see supabase/schema.sql: user_finance_select_admin policy).
 */
export const ADMIN_EMAIL = 'net-4dmin0o0@hamyon.internal'

export function usernameToAdminEmail(username: string): string {
  return `${username.trim().toLowerCase()}@hamyon.internal`
}

export interface AdminUserRow {
  userId: string
  email: string | null
  displayName: string
  updatedAt: string
  finance: FinanceData
}

interface RawRow {
  user_id: string
  updated_at: string
  data: {
    finance?: FinanceData
    displayName?: string
    email?: string
  } | null
}

function isValidFinance(value: unknown): value is FinanceData {
  if (typeof value !== 'object' || value === null) return false
  const f = value as Partial<FinanceData>
  return (
    Array.isArray(f.accounts) &&
    Array.isArray(f.transactions) &&
    Array.isArray(f.budgets) &&
    Array.isArray(f.goals) &&
    Array.isArray(f.templates)
  )
}

export async function fetchAllUsers(): Promise<AdminUserRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('user_finance')
    .select('user_id, data, updated_at')
    .order('updated_at', { ascending: false })
  if (error) throw error
  const rows = (data ?? []) as RawRow[]
  return rows
    .filter((row) => row.data && isValidFinance(row.data.finance))
    .map((row) => ({
      userId: row.user_id,
      email: row.data?.email ?? null,
      displayName: row.data?.displayName?.trim() ?? '',
      updatedAt: row.updated_at,
      finance: row.data!.finance!,
    }))
}
