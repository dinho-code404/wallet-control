import { ArrowDownLeft, ArrowUpRight, Tag, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassProgress } from '../../components/ui/GlassProgress'
import { LiquidGlass } from '../../components/ui/LiquidGlass'
import { Reveal } from '../../components/ui/Reveal'
import { categoryById } from '../../data/finance'
import { formatCompact, formatMoney, formatUzDate } from '../../lib/format'
import {
  budgetRows,
  categoryTotals,
  currentMonthKey,
  dailySparklinePoints,
  monthKeyOffset,
  monthTotals,
  percentChange,
  pluralPercent,
  todayISO,
  totalBalance,
} from '../../lib/finance'
import { t, type MessageKey } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { useFinanceStore } from '../../store/finance'
import { useSettingsStore } from '../../store/settings'

function Sparkline({ tone, points }: { tone: 'income' | 'expense'; points: string }) {
  return (
    <svg viewBox="0 0 96 32" className="h-8 w-24 overflow-visible" fill="none" aria-hidden="true">
      <polyline
        points={points}
        stroke={tone === 'income' ? 'rgb(var(--c-income))' : 'rgb(var(--c-expense))'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">{children}</h2>
  )
}

function greetingTitle(): MessageKey {
  const hour = new Date().getHours()
  if (hour < 12) return 'dashboard.greetingMorning'
  if (hour < 18) return 'dashboard.greetingDay'
  return 'dashboard.greetingEvening'
}

function relativeDateLabel(dateISO: string): string {
  const today = todayISO()
  const yesterdayDate = new Date()
  yesterdayDate.setDate(yesterdayDate.getDate() - 1)
  const yesterday = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`
  if (dateISO === today) return t('dashboard.today')
  if (dateISO === yesterday) return t('dashboard.yesterday')
  return formatUzDate(dateISO)
}

export function DashboardPage() {
  const theme = useSettingsStore((state) => state.theme)
  const displayName = useSettingsStore((state) => state.displayName)
  const accounts = useFinanceStore((s) => s.accounts)
  const transactions = useFinanceStore((s) => s.transactions)
  const budgets = useFinanceStore((s) => s.budgets)

  const balance = totalBalance(accounts, transactions)
  const thisMonth = monthTotals(transactions, currentMonthKey())
  const lastMonth = monthTotals(transactions, monthKeyOffset(-1))
  const incomeChange = percentChange(thisMonth.income, lastMonth.income)
  const expenseChange = percentChange(thisMonth.expense, lastMonth.expense)

  const recent = [...transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, 4)

  const budgetWarningRows = budgetRows(budgets, transactions, currentMonthKey()).slice(0, 3)
  const overBudgetCount = budgetRows(budgets, transactions, currentMonthKey()).filter(
    (r) => r.ratio >= 1,
  ).length

  const categoryRows = categoryTotals(transactions, currentMonthKey(), 'expense').slice(0, 5)
  const donutBackground = (() => {
    if (categoryRows.length === 0) return 'rgba(255,255,255,0.08)'
    let cursor = 0
    const stops = categoryRows.map((row, index) => {
      const start = cursor
      cursor += row.percent
      const end = index === categoryRows.length - 1 ? 100 : Math.min(100, cursor)
      return `${categoryById(row.categoryId).color} ${start}% ${end}%`
    })
    return `conic-gradient(${stops.join(', ')})`
  })()

  const months = Array.from({ length: 6 }, (_, i) => {
    const key = monthKeyOffset(i - 5)
    const totals = monthTotals(transactions, key)
    return { key, label: key.split('-')[1], expense: totals.expense }
  })
  const maxExpense = Math.max(1, ...months.map((m) => m.expense))

  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? id

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="grid gap-4 sm:gap-5 xl:grid-cols-4">
        <Reveal className="xl:col-span-2">
          <GlassCard level={2} padding="md" className="relative h-full overflow-hidden">
            <div
              className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full opacity-30 blur-3xl"
              style={{ backgroundImage: 'var(--grad-primary)' }}
              aria-hidden="true"
            />
            <div className="relative flex h-full flex-col justify-between gap-6">
              <div>
                <p className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink sm:text-[26px]">
                  {t(greetingTitle())}, {displayName}
                </p>
                <p className="mt-1 text-[13px] text-ink-muted">{t('dashboard.today')}, {formatUzDate(new Date())} {'\u00b7'} {t('dashboard.allAccounts')}</p>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
                    {t('dashboard.totalBalance')}
                  </p>
                  <LiquidGlass
                    className="mt-1.5"
                    cornerRadius={20}
                    padding="11px 16px"
                    displacementScale={54}
                    overLight={theme === 'light'}
                  >
                    <p className="font-display text-[clamp(1.3rem,5vw,2.35rem)] font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                      {formatMoney(balance)}
                    </p>
                  </LiquidGlass>
                </div>
                <GlassChip tone="blue" icon={<Wallet className="size-3.5" aria-hidden="true" />}>
                  {accounts.length} {t('dashboard.accountsShort')}
                </GlassChip>
              </div>
            </div>
          </GlassCard>
        </Reveal>

        <Reveal delay={0.05}>
          <GlassCard level={2} padding="md" className="h-full">
            <div className="flex items-start justify-between gap-3">
              <div>
                <SectionTitle>{t('dashboard.income')}</SectionTitle>
                <p className="mt-2 whitespace-nowrap font-display text-[16px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-[22px]">
                  {formatMoney(thisMonth.income)}
                </p>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-emerald-500/[0.12] text-emerald-500 dark:text-emerald-300">
                <ArrowDownLeft className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <p className="text-[11px] font-medium text-ink-muted">
                {incomeChange !== null && (
                  <>
                    <span className="font-semibold text-emerald-500 dark:text-emerald-300">
                      {pluralPercent(incomeChange)}
                    </span>{' '}
                  </>
                )}
                {t('dashboard.vsLastMonth')}
              </p>
              <Sparkline
                tone="income"
                points={dailySparklinePoints(transactions, 'income', 12)}
              />
            </div>
          </GlassCard>
        </Reveal>

        <Reveal delay={0.1}>
          <GlassCard level={2} padding="md" className="h-full">
            <div className="flex items-start justify-between gap-3">
              <div>
                <SectionTitle>{t('dashboard.expense')}</SectionTitle>
                <p className="mt-2 whitespace-nowrap font-display text-[16px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums sm:text-[22px]">
                  {formatMoney(thisMonth.expense)}
                </p>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-rose-500/[0.12] text-rose-500 dark:text-rose-300">
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <p className="text-[11px] font-medium text-ink-muted">
                {expenseChange !== null && (
                  <>
                    <span
                      className={cn(
                        'font-semibold',
                        expenseChange <= 0
                          ? 'text-emerald-500 dark:text-emerald-300'
                          : 'text-rose-500 dark:text-rose-300',
                      )}
                    >
                      {pluralPercent(expenseChange)}
                    </span>{' '}
                  </>
                )}
                {t('dashboard.vsLastMonth')}
              </p>
              <Sparkline
                tone="expense"
                points={dailySparklinePoints(transactions, 'expense', 12)}
              />
            </div>
          </GlassCard>
        </Reveal>
      </div>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-3">
        <Reveal delay={0.05} className="xl:col-span-2">
          <GlassCard level={2} padding="md" className="h-full">
            <div className="flex items-center justify-between gap-3">
              <SectionTitle>{t('dashboard.recent')}</SectionTitle>
              <Link
                to="/operations"
                className="rounded-full px-2 py-1 text-[11px] font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
              >
                {t('dashboard.viewAll')}
              </Link>
            </div>

            {recent.length === 0 ? (
              <p className="mt-5 text-[12px] text-ink-faint">{t('tx.emptyBody')}</p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--hairline)]">
                {recent.map((operation) => {
                  const category = categoryById(operation.categoryId)
                  const Icon = category.icon
                  const income = operation.amount > 0
                  return (
                    <li key={operation.id} className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-1">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-full border border-hairline bg-white/[0.05] text-ink-soft"
                        style={{ color: category.color }}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink">{operation.name}</p>
                        <p className="truncate text-[11px] text-ink-faint">
                          {relativeDateLabel(operation.date)} · {accountName(operation.accountId)}
                        </p>
                      </div>
                      <span className="hidden items-center gap-1.5 sm:flex">
                        <GlassChip tone={category.tone}>{t(category.labelKey)}</GlassChip>
                        {operation.tag && (
                          <GlassChip tone="neutral" icon={<Tag className="size-3" aria-hidden="true" />}>
                            {operation.tag}
                          </GlassChip>
                        )}
                      </span>
                      <p
                        className={cn(
                          'w-[6.5rem] shrink-0 whitespace-nowrap text-right text-[12px] font-semibold tabular-nums sm:w-28 sm:text-[13px]',
                          income ? 'text-emerald-500 dark:text-emerald-300' : 'text-ink-soft',
                        )}
                      >
                        {income ? '+' : '−'}
                        {formatMoney(Math.abs(operation.amount))}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}
          </GlassCard>
        </Reveal>

        <Reveal delay={0.1}>
          <GlassCard level={2} padding="md" className="h-full">
            <div className="flex items-center justify-between gap-3">
              <SectionTitle>{t('dashboard.budgetWarnings')}</SectionTitle>
              <Link
                to="/budget"
                className="rounded-full px-2 py-1 text-[11px] font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
              >
                {t('dashboard.viewAll')}
              </Link>
            </div>

            {budgetWarningRows.length === 0 ? (
              <p className="mt-5 text-[12px] text-ink-faint">{t('budget.emptyBody')}</p>
            ) : (
              <>
                <div className="mt-5 space-y-5">
                  {budgetWarningRows.map((budget) => (
                    <GlassProgress
                      key={budget.id}
                      label={`${t(categoryById(budget.categoryId).labelKey)} · ${formatMoney(budget.spent)} / ${formatMoney(budget.limit)}`}
                      value={budget.spent}
                      max={budget.limit}
                      size="sm"
                      showValue={false}
                    />
                  ))}
                </div>

                {overBudgetCount > 0 && (
                  <p className="mt-5 rounded-xl border border-hairline bg-white/[0.04] px-3 py-2 text-[11px] leading-relaxed text-ink-faint">
                    {overBudgetCount} {t('budget.over')}
                  </p>
                )}
              </>
            )}
          </GlassCard>
        </Reveal>
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <Reveal delay={0.05}>
          <GlassCard level={2} padding="md" className="h-full">
            <div className="flex items-center justify-between gap-3">
              <SectionTitle>{t('dashboard.categories')}</SectionTitle>
              <span className="text-[11px] font-medium text-ink-faint">{t('design.thisMonth')}</span>
            </div>

            <div className="mt-5 flex items-center gap-6">
              <div
                className="relative size-32 shrink-0 rounded-full sm:size-36"
                role="img"
                aria-label={t('dashboard.categories')}
                style={{ background: donutBackground }}
              >
                <div className="absolute inset-[22%] grid place-items-center rounded-full bg-[var(--bg-elevated)] backdrop-blur-sm">
                  <span className="text-[9px] tracking-[0.06em] text-ink-faint">{t('design.spent')}</span>
                  <span className="font-display text-sm font-semibold text-ink">
                    {formatCompact(thisMonth.expense)}
                  </span>
                </div>
              </div>

              {categoryRows.length === 0 ? (
                <p className="text-[12px] text-ink-faint">{t('stats.noData')}</p>
              ) : (
                <ul className="min-w-0 flex-1 space-y-2">
                  {categoryRows.map((category) => (
                    <li key={category.categoryId} className="flex items-center gap-2 text-[12px]">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: categoryById(category.categoryId).color }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 truncate text-ink-muted">
                        {t(categoryById(category.categoryId).labelKey)}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-ink-soft">
                        {category.percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </GlassCard>
        </Reveal>

        <Reveal delay={0.1}>
          <GlassCard level={2} padding="md" className="h-full">
            <div className="flex items-center justify-between gap-3">
              <SectionTitle>{t('dashboard.months')}</SectionTitle>
              <span className="text-[11px] font-medium text-ink-faint">
                {new Date().getFullYear()}
              </span>
            </div>

            <div
              className="mt-5 flex h-40 items-end gap-2 sm:gap-3"
              role="img"
              aria-label={t('dashboard.months')}
            >
              {months.map((month) => {
                const height = Math.max(4, Math.round((month.expense / maxExpense) * 100))
                const monthNames = [
                  'Yan',
                  'Fev',
                  'Mar',
                  'Apr',
                  'May',
                  'Iyun',
                  'Iyul',
                  'Avg',
                  'Sen',
                  'Okt',
                  'Noy',
                  'Dek',
                ]
                const label = monthNames[Number(month.label) - 1] ?? month.label
                return (
                  <div key={month.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                    <div className="flex h-32 w-full items-end rounded-lg bg-white/[0.03]">
                      <div
                        className="w-full rounded-lg bg-gradient-to-t from-[#2f5c3c] to-[#9ed8a8] opacity-80 transition-opacity hover:opacity-100"
                        style={{ height: `${height}%` }}
                        title={`${label}: ${formatMoney(month.expense)}`}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-ink-faint">{label}</span>
                  </div>
                )
              })}
            </div>
          </GlassCard>
        </Reveal>
      </div>
    </div>
  )
}
