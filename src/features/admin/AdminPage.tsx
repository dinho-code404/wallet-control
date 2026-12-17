import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  ListChecks,
  LoaderCircle,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Shield,
  Tag,
  Target,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassProgress } from '../../components/ui/GlassProgress'
import { Reveal } from '../../components/ui/Reveal'
import { categoryById } from '../../data/finance'
import { formatCompact, formatMoney, formatUzDate } from '../../lib/format'
import {
  budgetRows,
  categoryTotals,
  currentMonthKey,
  getTagStats,
  monthlySeries,
  monthTotals,
  totalBalance,
} from '../../lib/finance'
import { ADMIN_EMAIL, fetchAllUsers, usernameToAdminEmail, type AdminUserRow } from '../../lib/admin'
import { supabase } from '../../lib/supabase'
import { t } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { useAuthStore } from '../../store/auth'

function initialsOf(name: string, fallback: string): string {
  const parts = name.split(/\s+/).filter(Boolean).slice(0, 2)
  const joined = parts.map((p) => p.charAt(0).toUpperCase()).join('')
  return joined || fallback.slice(0, 2).toUpperCase()
}

function formatWhen(iso: string): string {
  const d = new Date(iso)
  const time = d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })
  return `${formatUzDate(d)} · ${time}`
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">{children}</h2>
  )
}

export function AdminPage() {
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)
  const isAdmin = Boolean(user && user.email === ADMIN_EMAIL)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    useAuthStore.getState().init()
  }, [])

  async function loadUsers() {
    setLoading(true)
    setLoadError(null)
    try {
      const rows = await fetchAllUsers()
      setUsers(rows)
      setSelectedId((prev) =>
        prev && rows.some((r) => r.userId === prev) ? prev : (rows[0]?.userId ?? null),
      )
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t('auth.errorGeneric'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isAdmin) void loadUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin])

  async function handleSignIn(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setAuthError(null)
    setBusy(true)
    const email = usernameToAdminEmail(username)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) {
      setAuthError(
        /invalid login credentials/i.test(error.message)
          ? t('auth.errorInvalid')
          : /failed to fetch|network/i.test(error.message)
            ? t('auth.errorNetwork')
            : error.message,
      )
      return
    }
    if (data.user && data.user.email !== ADMIN_EMAIL) {
      await supabase.auth.signOut()
      setAuthError(t('admin.accessDenied'))
    }
  }

  async function handleSignOut() {
    if (supabase) await supabase.auth.signOut()
    setUsers([])
    setSelectedId(null)
  }

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('uz-Latn')
    if (!q) return users
    return users.filter((u) =>
      `${u.displayName} ${u.email ?? ''} ${u.userId}`.toLocaleLowerCase('uz-Latn').includes(q),
    )
  }, [users, query])

  const selected = useMemo(
    () => users.find((u) => u.userId === selectedId) ?? null,
    [users, selectedId],
  )

  const overview = useMemo(() => {
    let txCount = 0
    let income = 0
    let expense = 0
    let goals = 0
    let lastActivity: string | null = null
    for (const u of users) {
      goals += u.finance.goals.length
      if (!lastActivity || u.updatedAt > lastActivity) lastActivity = u.updatedAt
      for (const tx of u.finance.transactions) {
        txCount += 1
        if (tx.amount > 0) income += tx.amount
        else expense += Math.abs(tx.amount)
      }
    }
    return { txCount, income, expense, goals, lastActivity }
  }, [users])

  const preview = useMemo(() => {
    if (!selected) return null
    const f = selected.finance
    const monthKey = currentMonthKey()
    const totals = monthTotals(f.transactions, monthKey)
    let allIncome = 0
    let allExpense = 0
    for (const tx of f.transactions) {
      if (tx.amount > 0) allIncome += tx.amount
      else allExpense += Math.abs(tx.amount)
    }
    const cats = categoryTotals(f.transactions, monthKey, 'expense').slice(0, 5)
    const donut = (() => {
      if (cats.length === 0) return 'rgba(255,255,255,0.08)'
      let cursor = 0
      const stops = cats.map((c, i) => {
        const start = cursor
        cursor += c.percent
        const end = i === cats.length - 1 ? 100 : Math.min(100, cursor)
        return `${categoryById(c.categoryId).color} ${start}% ${end}%`
      })
      return `conic-gradient(${stops.join(', ')})`
    })()
    const months = monthlySeries(f.transactions, 6)
    const maxExp = Math.max(1, ...months.map((m) => m.expense))
    return {
      balance: totalBalance(f.accounts, f.transactions),
      totals,
      allIncome,
      allExpense,
      cats,
      donut,
      months,
      maxExp,
      budgets: budgetRows(f.budgets, f.transactions, monthKey),
      tags: getTagStats(f.transactions),
      recent: [...f.transactions]
        .sort((x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : 0))
        .slice(0, 8),
    }
  }, [selected])

  if (!supabase) {
    return (
      <div className="grid min-h-dvh place-items-center px-4 py-10">
        <GlassCard level={1} radius="lg" padding="lg" className="w-full max-w-md">
          <h1 className="font-display text-xl font-semibold text-ink">{t('admin.title')}</h1>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{t('admin.notConfigured')}</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft underline-offset-2 hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t('design.backToApp')}
          </Link>
        </GlassCard>
      </div>
    )
  }

  if (!initialized) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <LoaderCircle className="size-6 animate-spin text-ink-faint" aria-hidden="true" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="grid min-h-dvh place-items-center px-4 py-10">
        <Reveal className="w-full max-w-md">
          <GlassCard level={1} radius="lg" padding="lg" className="relative overflow-hidden">
            <div
              className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full opacity-25 blur-3xl"
              style={{ backgroundImage: 'var(--grad-primary)' }}
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-11 place-items-center rounded-full text-white"
                  style={{ backgroundImage: 'var(--grad-primary)' }}
                >
                  <Shield className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg font-semibold leading-tight text-ink">
                    {t('admin.title')}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-ink-faint">
                    {t('app.tagline')}
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => void handleSignIn(e)} className="mt-6 space-y-3" noValidate>
                <GlassInput
                  label={t('admin.username')}
                  icon={UserRound}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="username"
                  autoComplete="username"
                  autoFocus
                />
                <GlassInput
                  label={t('admin.password')}
                  icon={Lock}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                {authError && (
                  <p
                    className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[12px] font-medium text-rose-600 dark:text-rose-200"
                    role="alert"
                  >
                    {authError}
                  </p>
                )}
                <GlassButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full rounded-full"
                  loading={busy}
                  disabled={busy}
                >
                  {t('admin.signIn')}
                </GlassButton>
              </form>

              <p className="mt-5 text-center text-[11px] text-ink-faint">
                <Link to="/" className="underline-offset-2 hover:text-ink-soft">
                  {t('design.backToApp')}
                </Link>
              </p>
            </div>
          </GlassCard>
        </Reveal>
      </div>
    )
  }

  const selectedName = selected
    ? selected.displayName || selected.email || selected.userId.slice(0, 8)
    : ''

  return (
    <div className="relative min-h-dvh">
      <header className="sticky top-3 z-40 mx-auto w-full max-w-[90rem] px-3 sm:px-6 lg:px-8">
        <GlassCard level={1} radius="lg" padding="none" sheen={false} className="rounded-2xl">
          <div className="flex items-center gap-2 p-2 pl-3 sm:pl-4">
            <span
              className="grid size-10 shrink-0 place-items-center rounded-full text-white"
              style={{ backgroundImage: 'var(--grad-primary)' }}
            >
              <Shield className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold leading-tight text-ink">
                {t('admin.title')}
              </p>
              <p className="truncate text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                {t('admin.subtitle')}
              </p>
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <GlassButton
                variant="glass"
                size="sm"
                className="rounded-full"
                loading={loading}
                leftIcon={<RefreshCw className="size-3.5" aria-hidden="true" />}
                onClick={() => void loadUsers()}
              >
                <span className="hidden sm:inline">{t('admin.refresh')}</span>
              </GlassButton>
              <GlassButton
                variant="ghost"
                size="sm"
                className="rounded-full"
                leftIcon={<LogOut className="size-3.5" aria-hidden="true" />}
                onClick={() => void handleSignOut()}
              >
                <span className="hidden sm:inline">{t('admin.signOut')}</span>
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </header>

      <main className="mx-auto w-full max-w-[90rem] space-y-4 px-3 pb-12 pt-4 sm:px-6 sm:pt-5 lg:px-8">
        <Reveal>
          <div className="px-1">
            <h1 className="font-display text-[clamp(1.35rem,4.8vw,2rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {t('admin.overview')}
            </h1>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
          {[
            { label: t('admin.totalUsers'), value: String(users.length), icon: Users },
            { label: t('admin.totalTransactions'), value: String(overview.txCount), icon: ListChecks },
            { label: t('admin.totalIncome'), value: formatCompact(overview.income), icon: Wallet },
            { label: t('admin.totalExpense'), value: formatCompact(overview.expense), icon: Wallet },
            { label: t('admin.totalGoals'), value: String(overview.goals), icon: Target },
            {
              label: t('admin.lastActivity'),
              value: overview.lastActivity ? formatWhen(overview.lastActivity) : t('admin.never'),
              icon: CalendarDays,
            },
          ].map((item, i) => {
            const Icon = item.icon
            return (
              <Reveal key={item.label} delay={i * 0.03}>
                <GlassCard level={2} padding="md" className="h-full">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                      {item.label}
                    </p>
                    <Icon className="size-4 shrink-0 text-ink-faint" aria-hidden="true" />
                  </div>
                  <p className="mt-2 truncate font-display text-lg font-semibold tabular-nums text-ink">
                    {item.value}
                  </p>
                </GlassCard>
              </Reveal>
            )
          })}
        </div>

        {loadError && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[12px] font-medium text-rose-600 dark:text-rose-200" role="alert">
            {t('auth.errorGeneric')} · {loadError}
          </p>
        )}

        <div className="grid items-start gap-4 lg:grid-cols-[340px_1fr]">
          <Reveal delay={0.05}>
            <GlassCard level={2} padding="md" className="lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-2">
                <SectionTitle>{t('admin.preview')}</SectionTitle>
                <GlassChip tone="neutral">{filteredUsers.length}</GlassChip>
              </div>
              <div className="mt-3">
                <GlassInput
                  icon={Search}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('admin.searchPlaceholder')}
                  aria-label={t('admin.searchPlaceholder')}
                />
              </div>

              {loading ? (
                <p className="flex items-center gap-2 py-8 text-[12px] text-ink-faint">
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  {t('common.loading')}…
                </p>
              ) : filteredUsers.length === 0 ? (
                <p className="py-8 text-center text-[12px] text-ink-faint">{t('admin.noUsers')}</p>
              ) : (
                <ul className="mt-3 max-h-[560px] space-y-1 overflow-y-auto pr-1">
                  {filteredUsers.map((u) => {
                    const name = u.displayName || u.email || u.userId.slice(0, 8)
                    const active = u.userId === selectedId
                    return (
                      <li key={u.userId}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedId(u.userId)}
                          className={cn(
                            'jelly flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]',
                            active
                              ? 'border-[rgb(var(--ring)/0.5)] bg-[rgb(var(--ring)/0.14)] text-ink'
                              : 'border-transparent text-ink-muted hover:bg-[rgb(var(--ink)/0.05)] hover:text-ink-soft',
                          )}
                        >
                          <span
                            className="grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundImage: 'var(--grad-primary)' }}
                            aria-hidden="true"
                          >
                            {initialsOf(u.displayName || u.email || u.userId, u.userId)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold text-ink">
                              {name}
                            </span>
                            <span className="block truncate text-[10px] text-ink-faint">
                              {u.email ?? u.userId.slice(0, 8)} · {u.finance.transactions.length}{' '}
                              {t('admin.totalTransactions').toLocaleLowerCase('uz-Latn')}
                            </span>
                          </span>
                          <span className="shrink-0 text-[10px] tabular-nums text-ink-faint">
                            {formatUzDate(u.updatedAt)}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </GlassCard>
          </Reveal>

          <div className="min-w-0 space-y-4">
            {!selected || !preview ? (
              <Reveal delay={0.08}>
                <GlassCard level={2} padding="lg">
                  <p className="py-10 text-center text-[13px] text-ink-muted">{t('admin.previewHint')}</p>
                </GlassCard>
              </Reveal>
            ) : (
              <>
                <Reveal delay={0.06}>
                  <GlassCard level={2} padding="md" className="relative overflow-hidden">
                    <div
                      className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full opacity-25 blur-3xl"
                      style={{ backgroundImage: 'var(--grad-primary)' }}
                      aria-hidden="true"
                    />
                    <div className="relative flex flex-wrap items-center gap-3">
                      <span
                        className="grid size-12 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                        style={{ backgroundImage: 'var(--grad-primary)' }}
                        aria-hidden="true"
                      >
                        {initialsOf(selected.displayName || selected.email || selected.userId, selected.userId)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-xl font-semibold text-ink">
                          {selectedName}
                        </p>
                        <p className="truncate text-[12px] text-ink-faint">
                          {selected.email ?? selected.userId}
                        </p>
                      </div>
                      <GlassChip tone="neutral">
                        {t('admin.updatedAt')}: {formatWhen(selected.updatedAt)}
                      </GlassChip>
                    </div>

                    <div className="relative mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
                      {[
                        { label: t('dashboard.totalBalance'), value: formatMoney(preview.balance) },
                        { label: t('admin.thisMonthIncome'), value: formatMoney(preview.totals.income) },
                        { label: t('admin.thisMonthExpense'), value: formatMoney(preview.totals.expense) },
                        { label: t('stats.net'), value: formatMoney(preview.allIncome - preview.allExpense) },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-xl border border-hairline bg-white/[0.04] px-3 py-2.5"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                            {kpi.label}
                          </p>
                          <p className="mt-1 truncate font-display text-base font-semibold tabular-nums text-ink">
                            {kpi.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="relative mt-3 text-[11px] tabular-nums text-ink-faint">
                      {t('admin.allTimeIncome')}: {formatMoney(preview.allIncome)} ·{' '}
                      {t('admin.allTimeExpense')}: {formatMoney(preview.allExpense)}
                    </p>
                  </GlassCard>
                </Reveal>

                <div className="grid gap-4 xl:grid-cols-2">
                  <Reveal delay={0.08}>
                    <GlassCard level={2} padding="md" className="h-full">
                      <SectionTitle>{t('dashboard.categories')}</SectionTitle>
                      <div className="mt-4 flex items-center gap-5">
                        <div
                          className="relative size-28 shrink-0 rounded-full"
                          role="img"
                          aria-label={t('dashboard.categories')}
                          style={{ background: preview.donut }}
                        >
                          <div className="absolute inset-[22%] grid place-items-center rounded-full bg-[var(--bg-elevated)]">
                            <span className="font-display text-[13px] font-semibold text-ink">
                              {formatCompact(preview.totals.expense)}
                            </span>
                          </div>
                        </div>
                        {preview.cats.length === 0 ? (
                          <p className="text-[12px] text-ink-faint">{t('stats.noData')}</p>
                        ) : (
                          <ul className="min-w-0 flex-1 space-y-1.5">
                            {preview.cats.map((c) => (
                              <li key={c.categoryId} className="flex items-center gap-2 text-[12px]">
                                <span
                                  className="size-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: categoryById(c.categoryId).color }}
                                  aria-hidden="true"
                                />
                                <span className="min-w-0 flex-1 truncate text-ink-muted">
                                  {t(categoryById(c.categoryId).labelKey)}
                                </span>
                                <span className="font-semibold tabular-nums text-ink-soft">
                                  {formatMoney(c.total)}
                                </span>
                                <span className="w-11 shrink-0 text-right tabular-nums text-ink-faint">
                                  {c.percent}%
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-5 border-t border-hairline pt-4">
                        <SectionTitle>{t('dashboard.months')}</SectionTitle>
                        <div className="mt-3 flex h-28 items-end gap-2" role="img" aria-label={t('dashboard.months')}>
                          {preview.months.map((m) => (
                            <div key={m.key} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                              <div className="flex h-20 w-full items-end rounded-md bg-white/[0.03]">
                                <div
                                  className="w-full rounded-md bg-gradient-to-t from-[#2f5c3c] to-[#9ed8a8] opacity-80"
                                  style={{
                                    height: `${Math.max(4, Math.round((m.expense / preview.maxExp) * 100))}%`,
                                  }}
                                  title={`${m.label}: ${formatMoney(m.expense)}`}
                                />
                              </div>
                              <span className="text-[9px] font-medium text-ink-faint">
                                {m.label.slice(0, 3)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </GlassCard>
                  </Reveal>

                  <Reveal delay={0.1}>
                    <GlassCard level={2} padding="md" className="h-full">
                      <SectionTitle>{t('admin.goals')}</SectionTitle>
                      {selected.finance.goals.length === 0 ? (
                        <p className="mt-3 text-[12px] text-ink-faint">{t('goal.emptyTitle')}</p>
                      ) : (
                        <ul className="mt-3 space-y-3">
                          {selected.finance.goals.map((g) => (
                            <li key={g.id}>
                              <div className="flex items-baseline justify-between gap-2 text-[12px]">
                                <span className="min-w-0 truncate font-semibold text-ink">{g.name}</span>
                                <span className="shrink-0 tabular-nums text-ink-muted">
                                  {formatMoney(g.current)} / {formatMoney(g.target)}
                                </span>
                              </div>
                              <div className="mt-1.5">
                                <GlassProgress value={g.current} max={g.target} showValue={false} size="sm" />
                              </div>
                              {g.deadline && (
                                <p className="mt-1 flex items-center gap-1 text-[10px] text-ink-faint">
                                  <CalendarDays className="size-3" aria-hidden="true" />
                                  {formatUzDate(g.deadline)}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-5 border-t border-hairline pt-4">
                        <SectionTitle>{t('admin.budgets')}</SectionTitle>
                        {preview.budgets.length === 0 ? (
                          <p className="mt-3 text-[12px] text-ink-faint">{t('budget.emptyTitle')}</p>
                        ) : (
                          <ul className="mt-3 space-y-3">
                            {preview.budgets.map((b) => (
                              <li key={b.id}>
                                <GlassProgress
                                  label={`${t(categoryById(b.categoryId).labelKey)} · ${formatMoney(b.spent)} / ${formatMoney(b.limit)}`}
                                  value={b.spent}
                                  max={b.limit}
                                  showValue={false}
                                  size="sm"
                                />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </GlassCard>
                  </Reveal>
                </div>

                <Reveal delay={0.12}>
                  <GlassCard level={2} padding="md">
                    <div className="flex flex-wrap items-center gap-2">
                      <SectionTitle>{t('admin.recent')}</SectionTitle>
                      {preview.tags.length > 0 && (
                        <span className="ml-auto flex flex-wrap items-center gap-1.5">
                          {preview.tags.map((tag) => (
                            <GlassChip
                              key={tag.key}
                              tone="neutral"
                              icon={<Tag className="size-3" aria-hidden="true" />}
                            >
                              {tag.label}: {formatMoney(tag.net)}
                            </GlassChip>
                          ))}
                        </span>
                      )}
                    </div>
                    {preview.recent.length === 0 ? (
                      <p className="mt-3 text-[12px] text-ink-faint">{t('tx.emptyTitle')}</p>
                    ) : (
                      <ul className="mt-2 divide-y divide-[var(--hairline)]">
                        {preview.recent.map((tx) => {
                          const category = categoryById(tx.categoryId)
                          const Icon = category.icon
                          const income = tx.amount > 0
                          return (
                            <li key={tx.id} className="flex items-center gap-3 py-2.5">
                              <span
                                className="grid size-8 shrink-0 place-items-center rounded-full border border-hairline bg-white/[0.05]"
                                style={{ color: category.color }}
                              >
                                <Icon className="size-3.5" aria-hidden="true" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-semibold text-ink">
                                  {tx.name}
                                </span>
                                <span className="block truncate text-[11px] text-ink-faint">
                                  {formatUzDate(tx.date)} · {t(category.labelKey)}
                                  {tx.tag ? ` · ${tx.tag}` : ''}
                                </span>
                              </span>
                              <span
                                className={cn(
                                  'shrink-0 text-[12px] font-semibold tabular-nums',
                                  income
                                    ? 'text-emerald-500 dark:text-emerald-300'
                                    : 'text-ink-soft',
                                )}
                              >
                                {income ? '+' : '−'}
                                {formatMoney(Math.abs(tx.amount))}
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </GlassCard>
                </Reveal>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
