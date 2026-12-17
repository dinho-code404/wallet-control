import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassTabs } from '../../components/ui/GlassTabs'
import { Reveal } from '../../components/ui/Reveal'
import { categoryById } from '../../data/finance'
import { formatCompact, formatMoney } from '../../lib/format'
import {
  categoryTotals,
  currentMonthKey,
  monthKeyOffset,
  monthlySeries,
  monthTotals,
} from '../../lib/finance'
import { t } from '../../lib/i18n'
import { useSettingsStore } from '../../store/settings'
import { useFinanceStore } from '../../store/finance'

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">{children}</h2>
  )
}

const CHART = {
  income: '#5ec99a',
  expense: '#e88a70',
}

export function StatsPage() {
  const transactions = useFinanceStore((s) => s.transactions)
  const theme = useSettingsStore((s) => s.theme)
  const [period, setPeriod] = useState('6')

  const monthsBack = Number(period)
  const series = useMemo(
    () => monthlySeries(transactions, monthsBack),
    [transactions, monthsBack],
  )

  const periodKeys = useMemo(
    () => Array.from({ length: monthsBack }, (_, i) => monthKeyOffset(i - (monthsBack - 1))),
    [monthsBack],
  )

  const periodTotals = useMemo(
    () =>
      periodKeys.reduce(
        (acc, key) => {
          const m = monthTotals(transactions, key)
          return { income: acc.income + m.income, expense: acc.expense + m.expense }
        },
        { income: 0, expense: 0 },
      ),
    [periodKeys, transactions],
  )

  const net = periodTotals.income - periodTotals.expense
  const savingsRate =
    periodTotals.income > 0 ? Math.round((net / periodTotals.income) * 100) : 0

  const currentTotals = categoryTotals(transactions, currentMonthKey(), 'expense')
  const pieData = currentTotals.map((row) => ({
    name: t(categoryById(row.categoryId).labelKey),
    value: row.total,
    color: categoryById(row.categoryId).color,
  }))

  const topCategory = currentTotals[0]
  const daysInPeriod = monthsBack * 30
  const dailyAverage = periodTotals.expense / Math.max(1, daysInPeriod)

  const tickColor = theme === 'light' ? '#5c7a60' : '#93aa97'
  const gridColor = theme === 'light' ? 'rgba(32,64,40,0.12)' : 'rgba(196,232,199,0.1)'

  const tooltipStyle = {
    backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.92)' : 'rgba(16,27,19,0.92)',
    border: '1px solid rgba(150,180,155,0.25)',
    borderRadius: 12,
    color: theme === 'light' ? '#16281b' : '#ecf5ec',
    fontSize: 12,
  }

  const kpis = [
    {
      label: t('stats.income'),
      value: formatMoney(periodTotals.income),
      icon: TrendingUp,
      tone: 'text-emerald-500 dark:text-emerald-300',
    },
    {
      label: t('stats.expense'),
      value: formatMoney(periodTotals.expense),
      icon: TrendingDown,
      tone: 'text-rose-500 dark:text-rose-300',
    },
    {
      label: t('stats.net'),
      value: formatMoney(net),
      icon: TrendingUp,
      tone: net >= 0 ? 'text-emerald-500 dark:text-emerald-300' : 'text-rose-500 dark:text-rose-300',
    },
  ]

  const hasData = periodTotals.income > 0 || periodTotals.expense > 0

  return (
    <div className="space-y-4 sm:space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-start justify-between gap-3 px-1">
          <div>
            <h1 className="font-display text-[clamp(1.15rem,4.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {t('shell.stats')}
            </h1>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink-muted">{t('stats.body')}</p>
          </div>
          <GlassTabs
            label={t('stats.period')}
            value={period}
            onChange={setPeriod}
            items={[
              { id: '3', label: '3 oy' },
              { id: '6', label: '6 oy' },
              { id: '12', label: '12 oy' },
            ]}
          />
        </div>
      </Reveal>

      <Reveal delay={0.03}>
        <div className="grid gap-3 sm:grid-cols-3">
          {kpis.map((kpi) => {
            const Icon = kpi.icon
            return (
              <GlassCard key={kpi.label} level={2} padding="md" className="h-full">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    {kpi.label}
                  </p>
                  <Icon className={`size-4 ${kpi.tone}`} aria-hidden="true" />
                </div>
                <p className="mt-2 whitespace-nowrap font-display text-xl font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums">
                  {kpi.value}
                </p>
              </GlassCard>
            )
          })}
        </div>
      </Reveal>

      {!hasData ? (
        <Reveal delay={0.06}>
          <GlassCard level={2} padding="lg">
            <p className="py-8 text-center text-sm text-ink-muted">{t('stats.noData')}</p>
          </GlassCard>
        </Reveal>
      ) : (
        <>
          <Reveal delay={0.05}>
            <GlassCard level={2} padding="md">
              <div className="flex items-center justify-between gap-3">
                <SectionTitle>{t('stats.incomeVsExpense')}</SectionTitle>
                <div className="flex items-center gap-3 text-[11px] text-ink-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ backgroundColor: CHART.income }} />
                    {t('stats.income')}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full" style={{ backgroundColor: CHART.expense }} />
                    {t('stats.expense')}
                  </span>
                </div>
              </div>
              <div className="mt-4 h-64 w-full" role="img" aria-label={t('stats.incomeVsExpense')}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: tickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: tickColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value: number) => formatCompact(value)}
                      width={68}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value, name) => [
                        formatMoney(Number(value ?? 0)),
                        name === 'income' ? t('stats.income') : t('stats.expense'),
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="income"
                      stroke={CHART.income}
                      strokeWidth={2}
                      fill={CHART.income}
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="expense"
                      stroke={CHART.expense}
                      strokeWidth={2}
                      fill={CHART.expense}
                      fillOpacity={0.18}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </Reveal>

          <div className="grid gap-4 sm:gap-5 lg:grid-cols-5">
            <Reveal delay={0.08} className="lg:col-span-3">
              <GlassCard level={2} padding="md" className="h-full">
                <SectionTitle>{t('stats.byMonth')}</SectionTitle>
                <div className="mt-4 h-56 w-full" role="img" aria-label={t('stats.byMonth')}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={series} margin={{ left: 4, right: 8, top: 8, bottom: 0 }} barGap={3}>
                      <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="label"
                        tick={{ fill: tickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: tickColor, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value: number) => formatCompact(value)}
                        width={68}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        cursor={{ fill: theme === 'light' ? 'rgba(32,64,40,0.06)' : 'rgba(255,255,255,0.05)' }}
                        formatter={(value, name) => [
                          formatMoney(Number(value ?? 0)),
                          name === 'income' ? t('stats.income') : t('stats.expense'),
                        ]}
                      />
                      <Bar dataKey="income" fill={CHART.income} radius={[6, 6, 0, 0]} maxBarSize={22} />
                      <Bar dataKey="expense" fill={CHART.expense} radius={[6, 6, 0, 0]} maxBarSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </GlassCard>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-2">
              <GlassCard level={2} padding="md" className="h-full">
                <SectionTitle>{t('stats.categoriesShare')}</SectionTitle>
                {pieData.length === 0 ? (
                  <p className="mt-6 text-[12px] text-ink-faint">{t('stats.noData')}</p>
                ) : (
                  <>
                    <div className="mt-2 h-44 w-full" role="img" aria-label={t('stats.categoriesShare')}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Tooltip
                            contentStyle={tooltipStyle}
                            formatter={(value) => formatMoney(Number(value ?? 0))}
                          />
                          <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius="62%"
                            outerRadius="88%"
                            paddingAngle={2}
                            strokeWidth={0}
                          >
                            {pieData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {currentTotals.slice(0, 5).map((row) => {
                        const category = categoryById(row.categoryId)
                        return (
                          <li key={row.categoryId} className="flex items-center gap-2 text-[12px]">
                            <span
                              className="size-2 shrink-0 rounded-full"
                              style={{ backgroundColor: category.color }}
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate text-ink-muted">
                              {t(category.labelKey)}
                            </span>
                            <span className="shrink-0 font-semibold tabular-nums text-ink-soft">
                              {formatMoney(row.total)}
                            </span>
                            <span className="w-10 shrink-0 text-right tabular-nums text-ink-faint">
                              {row.percent}%
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </>
                )}
              </GlassCard>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <GlassCard level={2} padding="md">
              <SectionTitle>{t('stats.insights')}</SectionTitle>
              <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
                  <dt className="text-[11px] text-ink-faint">{t('stats.topCategory')}</dt>
                  <dd className="mt-1 font-display text-base font-semibold text-ink">
                    {topCategory ? t(categoryById(topCategory.categoryId).labelKey) : '—'}
                  </dd>
                  {topCategory && (
                    <dd className="mt-0.5 text-[12px] tabular-nums text-ink-muted">
                      {formatMoney(topCategory.total)} · {topCategory.percent}%
                    </dd>
                  )}
                </div>
                <div className="rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
                  <dt className="text-[11px] text-ink-faint">{t('stats.dailyAverage')}</dt>
                  <dd className="mt-1 font-display text-base font-semibold text-ink tabular-nums">
                    {formatMoney(dailyAverage)}
                  </dd>
                </div>
                <div className="rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
                  <dt className="text-[11px] text-ink-faint">{t('stats.savingsRate')}</dt>
                  <dd
                    className={`mt-1 font-display text-base font-semibold tabular-nums ${
                      savingsRate >= 0
                        ? 'text-emerald-500 dark:text-emerald-300'
                        : 'text-rose-500 dark:text-rose-300'
                    }`}
                  >
                    {savingsRate}%
                  </dd>
                </div>
              </dl>
            </GlassCard>
          </Reveal>
        </>
      )}
    </div>
  )
}
