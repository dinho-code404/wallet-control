import {
  Banknote,
  Bus,
  Coffee,
  GraduationCap,
  HeartPulse,
  Home,
  MoreHorizontal,
  Repeat,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { GlassChipTone } from '../components/ui/GlassChip'
import type { MessageKey } from '../lib/i18n'

export type TransactionType = 'expense' | 'income'

export interface Account {
  id: string
  name: string
  /** Balance before the first recorded transaction. */
  openingBalance: number
}

export interface Category {
  id: string
  labelKey: MessageKey
  tone: GlassChipTone
  color: string
  icon: LucideIcon
}

export interface Pool {
  id: string
  name: string
}

export interface Transaction {
  id: string
  name: string
  /** Signed amount: positive = income, negative = expense. */
  amount: number
  type: TransactionType
  categoryId: string
  accountId: string
  /** ISO date (YYYY-MM-DD). */
  date: string
  note?: string
  /** Denormalized pool name snapshot (kept for exports/back-compat). */
  tag?: string
  /** Money pool this transaction belongs to. Undefined = main pool (Asosiy). */
  poolId?: string
  /**
   * Income-source link (Ajratish): root income transaction this entry
   * spends from (expense) or tops up (income). Undefined = standalone.
   */
  sourceId?: string
}

export interface Budget {
  id: string
  categoryId: string
  /** Monthly limit in UZS. Spent is computed from this month's transactions. */
  limit: number
}

export interface Goal {
  id: string
  name: string
  target: number
  current: number
  /** ISO date or empty string. */
  deadline: string
}

export interface Template {
  id: string
  name: string
  type: TransactionType
  amount: number
  categoryId: string
  accountId: string
  tag?: string
  poolId?: string
}

export interface FinanceData {
  pools: Pool[]
  accounts: Account[]
  transactions: Transaction[]
  budgets: Budget[]
  goals: Goal[]
  templates: Template[]
}

export const categories: Category[] = [
  { id: 'food', labelKey: 'design.food', tone: 'emerald', color: '#9dd2a6', icon: ShoppingBasket },
  { id: 'transport', labelKey: 'design.transport', tone: 'cyan', color: '#5ec99a', icon: Bus },
  { id: 'housing', labelKey: 'design.housing', tone: 'violet', color: '#6e9b60', icon: Home },
  { id: 'utilities', labelKey: 'design.utilities', tone: 'blue', color: '#7fb069', icon: Zap },
  { id: 'mobile', labelKey: 'design.mobile', tone: 'rose', color: '#e88a70', icon: Wallet },
  { id: 'cafe', labelKey: 'dashboard.cafe', tone: 'amber', color: '#cdb46b', icon: Coffee },
  { id: 'fun', labelKey: 'dashboard.fun', tone: 'violet', color: '#a8c96b', icon: Sparkles },
  { id: 'health', labelKey: 'cat.health', tone: 'rose', color: '#d97757', icon: HeartPulse },
  { id: 'shopping', labelKey: 'cat.shopping', tone: 'cyan', color: '#3fae8a', icon: ShoppingBag },
  { id: 'education', labelKey: 'cat.education', tone: 'blue', color: '#8fc79a', icon: GraduationCap },
  { id: 'salary', labelKey: 'dashboard.salary', tone: 'emerald', color: '#4fae7a', icon: Banknote },
  { id: 'transfer', labelKey: 'cat.transfer', tone: 'neutral', color: '#9db8a4', icon: Repeat },
  { id: 'other', labelKey: 'cat.other', tone: 'neutral', color: '#7d9b84', icon: MoreHorizontal },
]

export function categoryById(id: string): Category {
  return categories.find((c) => c.id === id) ?? categories[categories.length - 1]!
}

export const expenseCategories = categories.filter((c) => c.id !== 'salary' && c.id !== 'transfer')
export const incomeCategories = categories.filter((c) =>
  ['salary', 'transfer', 'other'].includes(c.id),
)

export function createEmptyData(): FinanceData {
  return {
    pools: [],
    accounts: [
      { id: 'uzcard', name: 'Uzcard', openingBalance: 0 },
      { id: 'humo', name: 'Humo', openingBalance: 0 },
      { id: 'cash', name: 'Naqd', openingBalance: 0 },
    ],
    transactions: [],
    budgets: [],
    goals: [],
    templates: [],
  }
}

function poolKey(name: string): string {
  return name.trim().toLocaleLowerCase('uz-Latn')
}

/** Builds pools from legacy free-form tags and links transactions/templates to them. */
export function normalizeFinanceData(data: FinanceData): FinanceData {
  const pools: Pool[] = Array.isArray(data.pools) ? data.pools : []
  const byKey = new Map<string, Pool>()
  for (const pool of pools) byKey.set(poolKey(pool.name), pool)

  const ensurePool = (tag?: string): Pool | undefined => {
    const name = tag?.trim()
    if (!name) return undefined
    const key = poolKey(name)
    const existing = byKey.get(key)
    if (existing) return existing
    const pool: Pool = { id: newId(), name }
    byKey.set(key, pool)
    pools.push(pool)
    return pool
  }

  const transactions = (data.transactions ?? []).map((tx) => {
    if (tx.poolId && pools.some((pool) => pool.id === tx.poolId)) return tx
    const pool = ensurePool(tx.tag)
    return pool ? { ...tx, poolId: pool.id } : tx
  })
  const templates = (data.templates ?? []).map((tpl) => {
    if (tpl.poolId && pools.some((pool) => pool.id === tpl.poolId)) return tpl
    const pool = ensurePool(tpl.tag)
    return pool ? { ...tpl, poolId: pool.id } : tpl
  })

  return { ...data, pools, transactions, templates }
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
