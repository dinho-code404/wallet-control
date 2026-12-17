import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
} from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassTabs } from '../../components/ui/GlassTabs'
import { Reveal } from '../../components/ui/Reveal'
import { categoryById, type Transaction } from '../../data/finance'
import { formatMoney, formatUzDate } from '../../lib/format'
import { currentMonthKey, getTagStats, monthTotals, normalizeTag, todayISO } from '../../lib/finance'
import { t } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { useFinanceStore } from '../../store/finance'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { EmptyState } from '../shared/EmptyState'
import { TransactionModal } from '../transactions/TransactionModal'

type TypeFilter = 'all' | 'income' | 'expense'

function groupLabel(dateISO: string): string {
  const today = todayISO()
  const yesterdayDate = new Date()
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const y = yesterdayDate.getFullYear()
  const m = String(yesterdayDate.getMonth() + 1).padStart(2, '0')
  const d = String(yesterdayDate.getDate()).padStart(2, '0')
  const yesterday = `${y}-${m}-${d}`
  if (dateISO === today) return t('dashboard.today')
  if (dateISO === yesterday) return t('dashboard.yesterday')
  return formatUzDate(dateISO)
}

export function OperationsPage() {
  const accounts = useFinanceStore((s) => s.accounts)
  const transactions = useFinanceStore((s) => s.transactions)
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction)

  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? '')

  // Header search submits ?q=... — mirror it when the param changes.
  useEffect(() => {
    setQuery(searchParams.get('q') ?? '')
  }, [searchParams])
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [accountFilter, setAccountFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState('all')
  const [sourceBlocked, setSourceBlocked] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [deleting, setDeleting] = useState<Transaction | null>(null)

  const thisMonth = monthTotals(transactions, currentMonthKey())

  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? id

  const categoryOptions = useMemo(
    () => [...new Set(transactions.map((tx) => tx.categoryId))],
    [transactions],
  )
  // If the selected category no longer has transactions, fall back to "all".
  const effectiveCategoryFilter =
    categoryFilter === 'all' || categoryOptions.includes(categoryFilter)
      ? categoryFilter
      : 'all'

  const tagStats = useMemo(() => getTagStats(transactions), [transactions])
  const hasUntagged = useMemo(() => transactions.some((tx) => !tx.tag), [transactions])
  const effectiveTagFilter =
    tagFilter === 'all' || tagFilter === '__none' || tagStats.some((tag) => tag.key === tagFilter)
      ? tagFilter
      : 'all'
  const txNameById = useMemo(
    () => new Map(transactions.map((tx) => [tx.id, tx.name])),
    [transactions],
  )

  useEffect(() => {
    if (!sourceBlocked) return
    const timeout = window.setTimeout(() => setSourceBlocked(false), 4000)
    return () => window.clearTimeout(timeout)
  }, [sourceBlocked])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions
      .filter((tx) => {
        if (effectiveTagFilter === '__none' && tx.tag) return false
        if (
          effectiveTagFilter !== 'all' &&
          effectiveTagFilter !== '__none' &&
          (!tx.tag || normalizeTag(tx.tag) !== effectiveTagFilter)
        )
          return false
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false
        if (effectiveCategoryFilter !== 'all' && tx.categoryId !== effectiveCategoryFilter) return false
        if (accountFilter !== 'all' && tx.accountId !== accountFilter) return false
        if (q) {
          const cat = categoryById(tx.categoryId)
          const haystack = `${tx.name} ${t(cat.labelKey)} ${accountName(tx.accountId)} ${tx.note ?? ''} ${tx.tag ?? ''}`.toLowerCase()
          if (!haystack.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, query, typeFilter, effectiveCategoryFilter, effectiveTagFilter, accountFilter, accounts])

  const groups = useMemo(() => {
    const map = new Map<string, Transaction[]>()
    for (const tx of filtered) {
      const list = map.get(tx.date) ?? []
      list.push(tx)
      map.set(tx.date, list)
    }
    return [...map.entries()]
  }, [filtered])

  const summary = [
    {
      label: t('tx.thisMonthIncome'),
      value: formatMoney(thisMonth.income),
      icon: ArrowDownLeft,
      tone: 'text-emerald-500 dark:text-emerald-300',
    },
    {
      label: t('tx.thisMonthExpense'),
      value: formatMoney(thisMonth.expense),
      icon: ArrowUpRight,
      tone: 'text-rose-500 dark:text-rose-300',
    },
    {
      label: t('tx.net'),
      value: formatMoney(thisMonth.net),
      icon: ArrowLeftRight,
      tone: thisMonth.net >= 0 ? 'text-emerald-500 dark:text-emerald-300' : 'text-rose-500 dark:text-rose-300',
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-start justify-between gap-3 px-1">
          <div>
            <h1 className="font-display text-[clamp(1.15rem,4.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {t('shell.operations')}
            </h1>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink-muted">{t('tx.body')}</p>
          </div>
          <GlassButton
            variant="primary"
            size="md"
            leftIcon={<Plus className="size-4" aria-hidden="true" />}
            onClick={() => {
              setEditing(null)
              setModalOpen(true)
            }}
            className="rounded-full"
          >
            {t('common.add')}
          </GlassButton>
        </div>
      </Reveal>

      <Reveal delay={0.03}>
        <div className="grid gap-3 sm:grid-cols-3">
          {summary.map((item) => {
            const Icon = item.icon
            return (
              <GlassCard key={item.label} level={2} padding="md" className="h-full">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    {item.label}
                  </p>
                  <Icon className={cn('size-4', item.tone)} aria-hidden="true" />
                </div>
                <p className="mt-2 font-display text-xl font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
                  {item.value}
                </p>
              </GlassCard>
            )
          })}
        </div>
      </Reveal>

      <Reveal delay={0.06}>
        <GlassCard level={2} padding="md">
          <div className="flex flex-wrap items-center gap-3">
            <GlassTabs
              label={t('tx.all')}
              value={typeFilter}
              onChange={(id) => setTypeFilter(id as TypeFilter)}
              items={[
                { id: 'all', label: t('tx.all') },
                { id: 'income', label: t('form.income') },
                { id: 'expense', label: t('form.expense') },
              ]}
            />
            <div className="min-w-[180px] flex-1">
              <GlassInput
                icon={Search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('shell.searchPlaceholder')}
                aria-label={t('tx.searchLabel')}
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <select
              value={effectiveCategoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={t('form.category')}
              className="glass-3 h-10 rounded-full px-3 text-[13px] font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.7)] dark:[color-scheme:dark]"
            >
              <option value="all">{t('form.category')}: {t('tx.all')}</option>
              {categoryOptions.map((id) => (
                <option key={id} value={id}>
                  {t(categoryById(id).labelKey)}
                </option>
              ))}
            </select>
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              aria-label={t('form.account')}
              className="glass-3 h-10 rounded-full px-3 text-[13px] font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.7)] dark:[color-scheme:dark]"
            >
              <option value="all">{t('form.account')}: {t('tx.all')}</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {(tagStats.length > 0 || hasUntagged) && (
              <select
                value={effectiveTagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                aria-label={t('form.tag')}
                className="glass-3 h-10 rounded-full px-3 text-[13px] font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.7)] dark:[color-scheme:dark]"
              >
                <option value="all">
                  {t('form.tag')}: {t('tx.tagAll')}
                </option>
                {tagStats.map((tag) => (
                  <option key={tag.key} value={tag.key}>
                    {tag.label} ({tag.count})
                  </option>
                ))}
                {hasUntagged && <option value="__none">{t('tx.noTag')}</option>}
              </select>
            )}
            <span className="ml-auto hidden items-center text-[11px] text-ink-faint sm:flex">
              {filtered.length} / {transactions.length}
            </span>
          </div>
        </GlassCard>
      </Reveal>

      {tagStats.length > 0 && (
        <Reveal delay={0.07}>
          <div className="flex flex-wrap items-center gap-2 px-1" aria-label={t('form.tag')}>
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              <Tag className="size-3.5" aria-hidden="true" />
              {t('tx.tagBalance')}
            </span>
            {tagStats.map((tag) => {
              const active = effectiveTagFilter === tag.key
              return (
                <button
                  key={tag.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTagFilter(active ? 'all' : tag.key)}
                  className={cn(
                    'jelly inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]',
                    active
                      ? 'border-[rgb(var(--ring)/0.5)] bg-[rgb(var(--ring)/0.16)] text-ink'
                      : 'border-hairline bg-white/[0.04] text-ink-muted hover:text-ink-soft',
                  )}
                >
                  <span>{tag.label}</span>
                  <span
                    className={cn(
                      'tabular-nums',
                      tag.net >= 0
                        ? 'text-emerald-500 dark:text-emerald-300'
                        : 'text-rose-500 dark:text-rose-300',
                    )}
                  >
                    {formatMoney(tag.net)}
                  </span>
                </button>
              )
            })}
          </div>
        </Reveal>
      )}

      {sourceBlocked && (
        <p className="px-1">
          <GlassChip tone="rose">{t('tx.sourceBlocked')}</GlassChip>
        </p>
      )}

      {filtered.length === 0 ? (
        <Reveal delay={0.08}>
          <EmptyState
            icon={ArrowLeftRight}
            title={t('tx.emptyTitle')}
            body={t('tx.emptyBody')}
            action={
              <GlassButton
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-4" aria-hidden="true" />}
                onClick={() => {
                  setEditing(null)
                  setModalOpen(true)
                }}
              >
                {t('common.add')}
              </GlassButton>
            }
          />
        </Reveal>
      ) : (
        <div className="space-y-4">
          {groups.map(([date, items], gi) => (
            <Reveal key={date} delay={Math.min(gi * 0.04, 0.16)}>
              <GlassCard level={2} padding="md">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
                    {groupLabel(date)}
                  </h2>
                  <span className="text-[11px] tabular-nums text-ink-faint">{items.length}</span>
                </div>
                <ul className="mt-2 divide-y divide-[var(--hairline)]">
                  {items.map((tx) => {
                    const category = categoryById(tx.categoryId)
                    const Icon = category.icon
                    const income = tx.amount > 0
                    return (
                      <li key={tx.id} className="group flex items-center gap-3 py-3 first:pt-2 last:pb-1">
                        <span
                          className="grid size-9 shrink-0 place-items-center rounded-full border border-hairline bg-white/[0.05] text-ink-soft"
                          style={{ color: category.color }}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-ink">{tx.name}</p>
                          <p className="truncate text-[11px] text-ink-faint">
                            {accountName(tx.accountId)}
                            {tx.note ? ` · ${tx.note}` : ''}
                          </p>
                        </div>
                        <span className="hidden items-center gap-1.5 sm:flex">
                          <GlassChip tone={category.tone}>{t(category.labelKey)}</GlassChip>
                          {tx.tag && (
                            <GlassChip tone="neutral" icon={<Tag className="size-3" aria-hidden="true" />}>
                              {tx.tag}
                            </GlassChip>
                          )}
                          {tx.sourceId && txNameById.get(tx.sourceId) && (
                            <GlassChip
                              tone="neutral"
                              icon={<ArrowDownLeft className="size-3" aria-hidden="true" />}
                            >
                              {txNameById.get(tx.sourceId)}
                            </GlassChip>
                          )}
                        </span>
                        <p
                          className={cn(
                            'w-[6rem] shrink-0 whitespace-nowrap text-right text-[12px] font-semibold tabular-nums sm:w-28 sm:text-[13px]',
                            income ? 'text-emerald-500 dark:text-emerald-300' : 'text-ink-soft',
                          )}
                        >
                          {income ? '+' : '−'}
                          {formatMoney(Math.abs(tx.amount))}
                        </p>
                        <div className="flex shrink-0 items-center gap-1">
                          <GlassButton
                            variant="ghost"
                            size="icon"
                            plain
                            aria-label={t('common.edit')}
                            title={t('common.edit')}
                            className="size-8 rounded-lg"
                            onClick={() => {
                              setEditing(tx)
                              setModalOpen(true)
                            }}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                          </GlassButton>
                          <GlassButton
                            variant="ghost"
                            size="icon"
                            plain
                            aria-label={t('common.delete')}
                            title={t('common.delete')}
                            className="size-8 rounded-lg hover:text-rose-500"
                            onClick={() => {
                              if (transactions.some((candidate) => candidate.sourceId === tx.id)) {
                                setSourceBlocked(true)
                              } else {
                                setDeleting(tx)
                              }
                            }}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </GlassButton>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      )}

      <TransactionModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        transaction={editing}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('tx.deleteTitle')}
        body={t('tx.deleteBody')}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteTransaction(deleting.id)
        }}
      />
    </div>
  )
}
