import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  createEmptyData,
  newId,
  normalizeFinanceData,
  type Budget,
  type FinanceData,
  type Goal,
  type Template,
  type Transaction,
  type TransactionType,
} from '../data/finance'

export interface PoolInput {
  name: string
}

export interface TransactionInput {
  name: string
  amount: number
  type: TransactionType
  categoryId: string
  accountId: string
  date: string
  note?: string
  tag?: string
  poolId?: string
  sourceId?: string
}

function cleanTag(tag?: string): string | undefined {
  const trimmed = tag?.trim()
  return trimmed ? trimmed : undefined
}

export interface FinanceState extends FinanceData {
  addPool: (name: string) => string
  renamePool: (id: string, name: string) => void
  deletePool: (id: string) => void
  addAccount: (name: string, openingBalance: number) => string
  updateAccount: (id: string, input: { name: string; openingBalance: number }) => void
  deleteAccount: (id: string) => boolean
  addTransaction: (input: TransactionInput) => string
  updateTransaction: (id: string, input: TransactionInput) => void
  deleteTransaction: (id: string) => void
  upsertBudget: (categoryId: string, limit: number) => void
  deleteBudget: (id: string) => void
  addGoal: (input: { name: string; target: number; deadline: string }) => string
  contributeToGoal: (id: string, amount: number) => void
  deleteGoal: (id: string) => void
  addTemplate: (input: Omit<Template, 'id'>) => string
  deleteTemplate: (id: string) => void
  replaceAll: (data: FinanceData) => void
  resetAll: () => void
}

const empty = createEmptyData()

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      ...empty,
      addPool: (name) => {
        const trimmed = name.trim()
        const existing = get().pools.find((pool) => pool.name.toLocaleLowerCase('uz-Latn') === trimmed.toLocaleLowerCase('uz-Latn'))
        if (existing) return existing.id
        const id = newId()
        set((state) => ({ pools: [...state.pools, { id, name: trimmed }] }))
        return id
      },
      renamePool: (id, name) =>
        set((state) => {
          const trimmed = name.trim()
          return {
            pools: state.pools.map((pool) => (pool.id === id ? { ...pool, name: trimmed } : pool)),
            transactions: state.transactions.map((tx) =>
              tx.poolId === id ? { ...tx, tag: trimmed } : tx,
            ),
            templates: state.templates.map((tpl) =>
              tpl.poolId === id ? { ...tpl, tag: trimmed } : tpl,
            ),
          }
        }),
      deletePool: (id) =>
        set((state) => ({
          pools: state.pools.filter((pool) => pool.id !== id),
          transactions: state.transactions.map((tx) =>
            tx.poolId === id ? { ...tx, poolId: undefined, tag: undefined } : tx,
          ),
          templates: state.templates.map((tpl) =>
            tpl.poolId === id ? { ...tpl, poolId: undefined, tag: undefined } : tpl,
          ),
        })),
      addAccount: (name, openingBalance) => {
        const id = newId()
        set((state) => ({
          accounts: [...state.accounts, { id, name: name.trim(), openingBalance }],
        }))
        return id
      },
      updateAccount: (id, input) =>
        set((state) => ({
          accounts: state.accounts.map((a) =>
            a.id === id ? { ...a, name: input.name.trim(), openingBalance: input.openingBalance } : a,
          ),
        })),
      deleteAccount: (id) => {
        const state = get()
        const inUse =
          state.transactions.some((t) => t.accountId === id) ||
          state.templates.some((t) => t.accountId === id) ||
          state.accounts.length <= 1
        if (inUse) return false
        set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) }))
        return true
      },
      addTransaction: (input) => {
        const id = newId()
        const pool = input.poolId
          ? (get().pools.find((pool) => pool.id === input.poolId) ?? null)
          : null
        const tx: Transaction = {
          id,
          name: input.name.trim(),
          amount: input.type === 'income' ? Math.abs(input.amount) : -Math.abs(input.amount),
          type: input.type,
          categoryId: input.categoryId,
          accountId: input.accountId,
          date: input.date,
          note: input.note?.trim() || undefined,
          tag: pool ? pool.name : cleanTag(input.tag),
          poolId: pool?.id,
          sourceId:
            input.sourceId && get().transactions.some((candidate) => candidate.id === input.sourceId)
              ? input.sourceId
              : undefined,
        }
        set((state) => ({ transactions: [tx, ...state.transactions] }))
        return id
      },
      updateTransaction: (id, input) =>
        set((state) => {
          const pool = input.poolId
            ? (state.pools.find((candidate) => candidate.id === input.poolId) ?? null)
            : null
          return {
          transactions: state.transactions.map((tx) =>
            tx.id === id
              ? {
                  ...tx,
                  name: input.name.trim(),
                  amount:
                    input.type === 'income' ? Math.abs(input.amount) : -Math.abs(input.amount),
                  type: input.type,
                  categoryId: input.categoryId,
                  accountId: input.accountId,
                  date: input.date,
                  note: input.note?.trim() || undefined,
                  tag: pool ? pool.name : cleanTag(input.tag),
                  poolId: pool?.id,
                  sourceId:
                    input.sourceId &&
                    state.transactions.some((candidate) => candidate.id === input.sourceId) &&
                    input.sourceId !== id
                      ? input.sourceId
                      : undefined,
                }
              : tx,
          ),
          }
        }),
      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        })),
      upsertBudget: (categoryId, limit) =>
        set((state) => {
          const existing = state.budgets.find((b) => b.categoryId === categoryId)
          if (existing) {
            return {
              budgets: state.budgets.map((b) =>
                b.id === existing.id ? { ...b, limit } : b,
              ),
            }
          }
          const budget: Budget = { id: newId(), categoryId, limit }
          return { budgets: [...state.budgets, budget] }
        }),
      deleteBudget: (id) =>
        set((state) => ({ budgets: state.budgets.filter((b) => b.id !== id) })),
      addGoal: (input) => {
        const id = newId()
        const goal: Goal = {
          id,
          name: input.name.trim(),
          target: Math.abs(input.target),
          current: 0,
          deadline: input.deadline,
        }
        set((state) => ({ goals: [goal, ...state.goals] }))
        return id
      },
      contributeToGoal: (id, amount) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, current: Math.min(g.target, g.current + Math.abs(amount)) } : g,
          ),
        })),
      deleteGoal: (id) => set((state) => ({ goals: state.goals.filter((g) => g.id !== id) })),
      addTemplate: (input) => {
        const id = newId()
        set((state) => ({
          templates: [{ ...input, id, name: input.name.trim() }, ...state.templates],
        }))
        return id
      },
      deleteTemplate: (id) =>
        set((state) => ({ templates: state.templates.filter((t) => t.id !== id) })),
      replaceAll: (data) => set({ ...normalizeFinanceData(data) }),
      resetAll: () => set({ ...createEmptyData() }),
    }),
    {
      name: 'hamyon-finance',
      version: 3,
      // v1 -> v2: drop the demo seed, start from a clean slate.
      // v2 -> v3: free-form tags become managed pools (Ajratish).
      migrate: (persisted: unknown) => {
        const state = persisted as Partial<FinanceState> | undefined
        if (state && Array.isArray(state.transactions)) {
          return normalizeFinanceData(state as FinanceData) as unknown as FinanceState
        }
        return createEmptyData() as unknown as FinanceState
      },
    },
  ),
)
