import type { Account, Budget, Pool, Transaction } from '../data/finance'

const UZ_MONTHS_CAP = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
] as const

export function monthKeyOf(dateISO: string): string {
  return dateISO.slice(0, 7)
}

export function currentMonthKey(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function monthKeyOffset(offsetMonths: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1)
  return currentMonthKey(d)
}

export function monthLabel(key: string): string {
  const [y, m] = key.split('-')
  const idx = Number(m) - 1
  const name = UZ_MONTHS_CAP[idx] ?? ''
  return y ? `${name}` : name
}

export function monthShort(key: string): string {
  const label = monthLabel(key)
  return label.slice(0, 3)
}

export function todayISO(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function accountBalance(account: Account, transactions: Transaction[]): number {
  let total = account.openingBalance
  for (const tx of transactions) {
    if (tx.accountId === account.id) total += tx.amount
  }
  return total
}

export function totalBalance(accounts: Account[], transactions: Transaction[]): number {
  return accounts.reduce((sum, a) => sum + accountBalance(a, transactions), 0)
}

export interface MonthTotals {
  income: number
  expense: number
  net: number
}

export function monthTotals(transactions: Transaction[], key: string): MonthTotals {
  let income = 0
  let expense = 0
  for (const tx of transactions) {
    if (monthKeyOf(tx.date) !== key) continue
    if (tx.amount > 0) income += tx.amount
    else expense += Math.abs(tx.amount)
  }
  return { income, expense, net: income - expense }
}

export function categorySpent(
  transactions: Transaction[],
  categoryId: string,
  key: string,
): number {
  let spent = 0
  for (const tx of transactions) {
    if (tx.categoryId === categoryId && monthKeyOf(tx.date) === key && tx.amount < 0) {
      spent += Math.abs(tx.amount)
    }
  }
  return spent
}

export interface CategoryTotal {
  categoryId: string
  total: number
  percent: number
}

export function categoryTotals(
  transactions: Transaction[],
  key: string,
  type: 'expense' | 'income' = 'expense',
): CategoryTotal[] {
  const map = new Map<string, number>()
  let sum = 0
  for (const tx of transactions) {
    if (monthKeyOf(tx.date) !== key) continue
    const isIncome = tx.amount > 0
    if (type === 'expense' && isIncome) continue
    if (type === 'income' && !isIncome) continue
    const value = Math.abs(tx.amount)
    map.set(tx.categoryId, (map.get(tx.categoryId) ?? 0) + value)
    sum += value
  }
  return [...map.entries()]
    .map(([categoryId, total]) => ({
      categoryId,
      total,
      percent: sum > 0 ? Math.round((total / sum) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.total - a.total)
}

export interface MonthlyPoint {
  key: string
  label: string
  income: number
  expense: number
  net: number
}

export function monthlySeries(transactions: Transaction[], monthsBack: number): MonthlyPoint[] {
  const points: MonthlyPoint[] = []
  for (let offset = -(monthsBack - 1); offset <= 0; offset++) {
    const key = monthKeyOffset(offset)
    const totals = monthTotals(transactions, key)
    points.push({ key, label: monthLabel(key), ...totals })
  }
  return points
}

export interface BudgetRow extends Budget {
  spent: number
  remaining: number
  ratio: number
}

export function budgetRows(
  budgets: Budget[],
  transactions: Transaction[],
  key: string,
): BudgetRow[] {
  return budgets
    .map((budget) => {
      const spent = categorySpent(transactions, budget.categoryId, key)
      return {
        ...budget,
        spent,
        remaining: budget.limit - spent,
        ratio: budget.limit > 0 ? spent / budget.limit : 0,
      }
    })
    .sort((a, b) => b.ratio - a.ratio)
}

/** Builds polyline points for a sparkline from daily sums of the last `days` days. */
export function dailySparklinePoints(
  transactions: Transaction[],
  type: 'income' | 'expense',
  days = 12,
  width = 96,
  height = 32,
): string {
  const buckets: number[] = Array.from({ length: days }, () => 0)
  const now = new Date()
  for (const tx of transactions) {
    const date = new Date(`${tx.date}T00:00:00`)
    const diffDays = Math.floor((startOfDay(now).getTime() - startOfDay(date).getTime()) / 86_400_000)
    if (diffDays < 0 || diffDays >= days) continue
    const isIncome = tx.amount > 0
    if (type === 'income' && !isIncome) continue
    if (type === 'expense' && isIncome) continue
    buckets[days - 1 - diffDays] = (buckets[days - 1 - diffDays] ?? 0) + Math.abs(tx.amount)
  }
  const max = Math.max(1, ...buckets)
  return buckets
    .map((value, i) => {
      const x = (i / (days - 1)) * width
      const y = height - 3 - (value / max) * (height - 6)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

function startOfDay(d: Date): Date {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  return copy
}

/** Parses a money input like "1 500 000" or "1500000" into a number. */
export function parseAmountInput(value: string): number {
  const digits = value.replace(/[^\d]/g, '')
  if (!digits) return 0
  return Number(digits)
}

/** Groups digits with spaces for amount inputs: 1500000 -> "1 500 000". */
export function groupAmount(value: string): string {
  const digits = value.replace(/[^\d]/g, '').replace(/^0+(?=\d)/, '')
  if (!digits) return ''
  return new Intl.NumberFormat('ru-RU').format(Number(digits)).replace(/\u00A0|\u202F/g, ' ')
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return ((current - previous) / previous) * 100
}

export function pluralPercent(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '−' : ''
  const formatted = Math.abs(value).toFixed(1).replace('.', ',')
  return `${sign}${formatted}%`
}

export function normalizeTag(tag: string): string {
  return tag.trim().toLocaleLowerCase('uz-Latn')
}

export interface TagStat {
  /** Normalized key used for filtering. */
  key: string
  /** Display label (first-seen spelling). */
  label: string
  count: number
  /** Signed sum across all transactions with this tag. */
  net: number
}

/** Per-tag balances across all transactions, largest absolute net first. */
export function getTagStats(transactions: Transaction[]): TagStat[] {
  const map = new Map<string, TagStat>()
  for (const tx of transactions) {
    if (!tx.tag) continue
    const key = normalizeTag(tx.tag)
    const existing = map.get(key)
    if (existing) {
      existing.count += 1
      existing.net += tx.amount
    } else {
      map.set(key, { key, label: tx.tag.trim(), count: 1, net: tx.amount })
    }
  }
  return [...map.values()].sort((a, b) => Math.abs(b.net) - Math.abs(a.net))
}

/** Balance of one pool (poolId undefined/null = main pool), optionally excluding a transaction (edit mode). */
export function poolBalance(
  transactions: Transaction[],
  poolId: string | null | undefined,
  excludeId?: string,
): number {
  let total = 0
  for (const tx of transactions) {
    if (excludeId && tx.id === excludeId) continue
    const belongs = poolId ? tx.poolId === poolId : !tx.poolId
    if (belongs) total += tx.amount
  }
  return total
}

export interface PoolStat {
  poolId: string
  label: string
  count: number
  net: number
}

/** Per-pool balances for every managed pool, largest absolute net first. */
export function getPoolStats(transactions: Transaction[], pools: Pool[]): PoolStat[] {
  return pools
    .map((pool) => {
      let count = 0
      let net = 0
      for (const tx of transactions) {
        if (tx.poolId === pool.id) {
          count += 1
          net += tx.amount
        }
      }
      return { poolId: pool.id, label: pool.name, count, net }
    })
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net))
}

export interface IncomeSource {
  root: Transaction
  /** Signed sum of the whole group (root + top-ups - linked expenses). */
  remainder: number
  incomeTotal: number
  expenseTotal: number
  txCount: number
}

/** Signed remainder of one income source, optionally excluding a transaction (edit mode). */
export function sourceRemainder(
  transactions: Transaction[],
  rootId: string,
  excludeId?: string,
): number {
  let total = 0
  for (const tx of transactions) {
    if (excludeId && tx.id === excludeId) continue
    if (tx.id === rootId || tx.sourceId === rootId) total += tx.amount
  }
  return total
}

/** Root incomes (standalone entries others top up / spend from), newest first. */
export function getIncomeSources(transactions: Transaction[]): IncomeSource[] {
  return transactions
    .filter((tx) => tx.type === 'income' && !tx.sourceId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map((root) => {
      let incomeTotal = 0
      let expenseTotal = 0
      let txCount = 0
      for (const tx of transactions) {
        if (tx.id !== root.id && tx.sourceId !== root.id) continue
        txCount += 1
        if (tx.amount > 0) incomeTotal += tx.amount
        else expenseTotal += Math.abs(tx.amount)
      }
      return { root, remainder: incomeTotal - expenseTotal, incomeTotal, expenseTotal, txCount }
    })
}
