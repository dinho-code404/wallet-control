import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Cloud, Database, Download, Languages, Lock, LogIn, LogOut, Palette, RefreshCw, RotateCcw, Table2, Upload, UserRound } from 'lucide-react'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassSwitch } from '../../components/ui/GlassSwitch'
import { ThemeToggle } from '../../components/ui/ThemeToggle'
import { Reveal } from '../../components/ui/Reveal'
import { useSettingsStore } from '../../store/settings'
import { useFinanceStore } from '../../store/finance'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { syncNow, signOutAndClearLocal } from '../../lib/sync'
import { useAuthStore } from '../../store/auth'
import { useSyncStore } from '../../store/sync'
import { useSkipLoginStore } from '../../store/skipLogin'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { AccountsCard } from './AccountsCard'
import { categoryById, type FinanceData } from '../../data/finance'
import { t } from '../../lib/i18n'
import { formatUzDate } from '../../lib/format'

function CardTitle({ children }: { children: string }) {
  return (
    <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
      {children}
    </h2>
  )
}

export function SettingsPage() {
  const navigate = useNavigate()
  const reduceTransparency = useSettingsStore((state) => state.reduceTransparency)
  const setReduceTransparency = useSettingsStore((state) => state.setReduceTransparency)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const displayName = useSettingsStore((state) => state.displayName)
  const currency = useSettingsStore((state) => state.currency)
  const usdRate = useSettingsStore((state) => state.usdRate)
  const setCurrency = useSettingsStore((state) => state.setCurrency)
  const setUsdRate = useSettingsStore((state) => state.setUsdRate)
  const [rateText, setRateText] = useState(String(usdRate))
  const setDisplayName = useSettingsStore((state) => state.setDisplayName)
  const [nameDraft, setNameDraft] = useState(displayName)
  const [newPassword, setNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | undefined>()
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [nameError, setNameError] = useState<string | undefined>()

  useEffect(() => {
    setNameDraft(displayName)
  }, [displayName])

  useEffect(() => {
    setRateText(String(usdRate))
  }, [usdRate])

  useEffect(() => {
    if (!passwordSaved) return
    const timeout = window.setTimeout(() => setPasswordSaved(false), 2400)
    return () => window.clearTimeout(timeout)
  }, [passwordSaved])

  useEffect(() => {
    if (!profileSaved) return
    const timeout = window.setTimeout(() => setProfileSaved(false), 2400)
    return () => window.clearTimeout(timeout)
  }, [profileSaved])

  const authUser = useAuthStore((state) => state.user)
  const skipLogin = useSkipLoginStore((state) => state.skipped)
  const lastSyncedAt = useSyncStore((state) => state.lastSyncedAt)
  const syncingNow = useSyncStore((state) => state.syncing)
  const syncError = useSyncStore((state) => state.error)

  const transactions = useFinanceStore((state) => state.transactions)
  const budgets = useFinanceStore((state) => state.budgets)
  const goals = useFinanceStore((state) => state.goals)
  const templates = useFinanceStore((state) => state.templates)
  const accounts = useFinanceStore((state) => state.accounts)
  const replaceAll = useFinanceStore((state) => state.replaceAll)
  const resetAll = useFinanceStore((state) => state.resetAll)

  const [resetDone, setResetDone] = useState(false)
  const [importMessage, setImportMessage] = useState<string | null>(null)
  const [importError, setImportError] = useState(false)
  const [resetDataOpen, setResetDataOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!resetDone) return
    const timeout = window.setTimeout(() => setResetDone(false), 2400)
    return () => window.clearTimeout(timeout)
  }, [resetDone])

  function handleReset() {
    setTheme('dark')
    setReduceTransparency(false)
    setResetDone(true)
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  function todayStamp(): string {
    return new Date().toISOString().slice(0, 10)
  }

  // Machine backup for Import (JSON inside a branded .hamyon file).
  function handleExportBackup() {
    const payload = JSON.stringify({ accounts, transactions, budgets, goals, templates }, null, 2)
    downloadBlob(new Blob([payload], { type: 'application/json' }), `hamyon-${todayStamp()}.hamyon`)
  }

  // Human-readable report that opens in Excel / Google Sheets.
  function handleExportCsv() {
    const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? id
    const esc = (value: string | number): string => {
      const text = String(value)
      return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
    }
    const header = ['Sana', 'Nom', 'Turi', 'Kategoriya', 'Hisob', 'Summa (so\u2018m)', 'Izoh']
    const rows = [...transactions]
      .sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0))
      .map((tx) =>
        [
          tx.date,
          tx.name,
          tx.amount > 0 ? t('form.income') : t('form.expense'),
          t(categoryById(tx.categoryId).labelKey),
          accountName(tx.accountId),
          tx.amount,
          tx.note ?? '',
        ]
          .map(esc)
          .join(';'),
      )
    const csv = '\uFEFF' + [header.map(esc).join(';'), ...rows].join('\r\n')
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `hamyon-hisobot-${todayStamp()}.csv`)
  }

  async function handleImportFile(file: File) {
    setImportError(false)
    setImportMessage(null)
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as Record<string, unknown>
      const candidate = {
        pools: Array.isArray(parsed.pools) ? parsed.pools : undefined,
        accounts: parsed.accounts,
        transactions: parsed.transactions,
        budgets: parsed.budgets,
        goals: parsed.goals,
        templates: parsed.templates,
      }
      const isRecord = (v: unknown): v is Record<string, unknown> =>
        typeof v === 'object' && v !== null
      const hasFields = (rows: unknown, fields: string[]): boolean =>
        Array.isArray(rows) &&
        rows.every((row) => isRecord(row) && fields.every((f) => f in row))
      if (
        !hasFields(candidate.accounts, ['id', 'name', 'openingBalance']) ||
        !hasFields(candidate.transactions, ['id', 'name', 'amount', 'type', 'categoryId', 'accountId', 'date']) ||
        !hasFields(candidate.budgets, ['id', 'categoryId', 'limit']) ||
        !hasFields(candidate.goals, ['id', 'name', 'target', 'current']) ||
        !hasFields(candidate.templates, ['id', 'name', 'type', 'amount', 'categoryId', 'accountId'])
      ) {
        throw new Error('invalid shape')
      }
      replaceAll(candidate as unknown as FinanceData)
      setImportMessage(t('settings.importDone'))
    } catch {
      setImportError(true)
      setImportMessage(t('settings.importError'))
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 sm:space-y-5">
      <Reveal>
        <div className="px-1">
          <h1 className="font-display text-[clamp(1.15rem,4.8vw,2.15rem)] font-semibold tracking-[-0.03em] text-ink">
            {t('settings.title')}
          </h1>
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink-muted">
            {t('settings.body')}
          </p>
        </div>
      </Reveal>

      <Reveal delay={0.02}>
        <GlassCard level={2} padding="md">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-ink-soft">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <CardTitle>{t('settings.profile')}</CardTitle>
            {profileSaved && <GlassChip tone="emerald">{t('settings.profileSaved')}</GlassChip>}
          </div>

          <form
            className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault()
              const name = nameDraft.trim()
              if (!name) {
                setNameError(t('onboarding.error'))
                return
              }
              setNameError(undefined)
              setDisplayName(name)
              setProfileSaved(true)
            }}
            noValidate
          >
            <GlassInput
              label={t('settings.displayName')}
              hint={t('settings.displayNameHint')}
              icon={UserRound}
              value={nameDraft}
              onChange={(event) => {
                setNameDraft(event.target.value)
                if (nameError) setNameError(undefined)
              }}
              placeholder={t('onboarding.placeholder')}
              error={nameError}
              autoComplete="name"
              containerClassName="min-w-0 flex-1"
            />
            <GlassButton type="submit" variant="primary" size="md" className="shrink-0 rounded-full">
              {t('common.save')}
            </GlassButton>
          </form>

          {isSupabaseConfigured && authUser && (
            <form
              className="mt-4 flex flex-col gap-2.5 border-t border-hairline pt-4 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault()
                void (async () => {
                  if (newPassword.length < 6) {
                    setPasswordError(t('settings.passwordTooShort'))
                    return
                  }
                  if (!supabase) return
                  const { error } = await supabase.auth.updateUser({ password: newPassword })
                  if (error) {
                    setPasswordError(error.message)
                    return
                  }
                  setPasswordError(undefined)
                  setNewPassword('')
                  setPasswordSaved(true)
                })()
              }}
              noValidate
            >
              <GlassInput
                label={t('settings.password')}
                hint={t('settings.passwordHint')}
                icon={Lock}
                type="password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  if (passwordError) setPasswordError(undefined)
                }}
                placeholder="••••••••"
                error={passwordError}
                autoComplete="new-password"
                containerClassName="min-w-0 flex-1"
              />
              <GlassButton type="submit" variant="glass" size="md" className="shrink-0 rounded-full">
                {t('settings.setPassword')}
              </GlassButton>
              {passwordSaved && <GlassChip tone="emerald">{t('settings.passwordSaved')}</GlassChip>}
            </form>
          )}
        </GlassCard>
      </Reveal>

      <Reveal delay={0.025}>
        <AccountsCard />
      </Reveal>


      <Reveal delay={0.03}>
        <GlassCard level={2} padding="md">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-ink-soft">
              <Cloud className="size-4" aria-hidden="true" />
            </span>
            <CardTitle>{t('sync.title')}</CardTitle>
            <span className="ml-auto">
              {authUser ? (
                <GlassChip tone="emerald">{t('sync.cloudMode')}</GlassChip>
              ) : (
                <GlassChip tone="neutral">{t('sync.localMode')}</GlassChip>
              )}
            </span>
          </div>

          {!isSupabaseConfigured ? (
            <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">{t('sync.notConfiguredBody')}</p>
          ) : authUser ? (
            <>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
                {t('sync.signedInAs')}:{' '}
                <span className="font-semibold text-ink-soft">{authUser.email ?? '—'}</span>
              </p>
              <p className="mt-1 text-[12px] text-ink-faint">
                {t('sync.lastSynced')}:{' '}
                {lastSyncedAt
                  ? `${formatUzDate(lastSyncedAt)} \u00b7 ${new Date(lastSyncedAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}`
                  : t('sync.never')}
              </p>
              {syncError && (
                <p className="mt-2">
                  <GlassChip tone="rose">{t('sync.error')}</GlassChip>
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <GlassButton
                  variant="primary"
                  size="sm"
                  loading={syncingNow}
                  leftIcon={<RefreshCw className="size-4" aria-hidden="true" />}
                  onClick={() => void syncNow()}
                >
                  {t('sync.syncNow')}
                </GlassButton>
                <GlassButton
                  variant="danger"
                  size="sm"
                  leftIcon={<LogOut className="size-4" aria-hidden="true" />}
                  onClick={() => void signOutAndClearLocal()}
                >
                  {t('auth.signOut')}
                </GlassButton>
              </div>
            </>
          ) : (
            <>
              <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
                {skipLogin ? t('sync.localOnly') : t('sync.signInToSync')}
              </p>
              <div className="mt-4">
                <GlassButton
                  variant="primary"
                  size="sm"
                  leftIcon={<LogIn className="size-4" aria-hidden="true" />}
                  onClick={() => navigate('/login')}
                >
                  {t('auth.signIn')}
                </GlassButton>
              </div>
            </>
          )}
        </GlassCard>
      </Reveal>

      <Reveal delay={0.05}>
        <GlassCard level={2} padding="md">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-ink-soft">
              <Palette className="size-4" aria-hidden="true" />
            </span>
            <CardTitle>{t('settings.appearance')}</CardTitle>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
            {t('settings.appearanceBody')}
          </p>

          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
              <div>
                <p className="text-[13px] font-semibold text-ink">{t('settings.theme')}</p>
                <p className="text-[11px] text-ink-faint">
                  {t('settings.themeDark')} / {t('settings.themeLight')}
                </p>
              </div>
              <ThemeToggle />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-ink">
                  {t('settings.reduceTransparency')}
                </p>
                <p className="text-[11px] text-ink-faint">
                  {t('settings.reduceTransparencyHint')}
                </p>
              </div>
              <GlassSwitch
                checked={reduceTransparency}
                onChange={setReduceTransparency}
                hint={t('settings.reduceTransparency')}
              />
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.1}>
        <GlassCard level={2} padding="md">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-ink-soft">
              <Languages className="size-4" aria-hidden="true" />
            </span>
            <CardTitle>{t('settings.language')}</CardTitle>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
            {t('settings.languageBody')}
          </p>

          <dl className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
              <dt className="text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                {t('settings.languageLabel')}
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-ink">
                {t('settings.languageValue')}
              </dd>
            </div>
            <div className="rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
              <dt className="text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                {t('settings.currency')}
              </dt>
              <dd className="mt-1 text-[13px] font-semibold text-ink">
                {currency === 'USD' ? 'USD · $' : t('settings.currencyValue')}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-hairline pt-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-[13px] font-semibold text-ink-soft">{t('settings.currency')}</p>
              <div className="flex gap-1.5">
                <GlassButton
                  variant={currency === 'UZS' ? 'primary' : 'glass'}
                  size="sm"
                  className="rounded-full"
                  onClick={() => setCurrency('UZS')}
                >
                  UZS · so‘m
                </GlassButton>
                <GlassButton
                  variant={currency === 'USD' ? 'primary' : 'glass'}
                  size="sm"
                  className="rounded-full"
                  onClick={() => setCurrency('USD')}
                >
                  USD · $
                </GlassButton>
              </div>
            </div>
            {currency === 'USD' && (
              <GlassInput
                label={t('settings.usdRate')}
                value={rateText}
                onChange={(event) => {
                  setRateText(event.target.value.replace(/[^\d]/g, ''))
                  const parsed = Number(event.target.value.replace(/[^\d]/g, ''))
                  if (parsed > 0) setUsdRate(parsed)
                }}
                inputMode="numeric"
                containerClassName="min-w-0 flex-1"
              />
            )}
          </div>
        </GlassCard>
      </Reveal>

      <Reveal delay={0.15}>
        <GlassCard level={2} padding="md">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-ink-soft">
              <Database className="size-4" aria-hidden="true" />
            </span>
            <CardTitle>{t('settings.data')}</CardTitle>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">
            {t('settings.dataBody')}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <GlassChip tone="blue">{t('settings.demoMode')}</GlassChip>
            {resetDone && <GlassChip tone="emerald">{t('settings.resetDone')}</GlassChip>}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: t('settings.countTransactions'), value: transactions.length },
              { label: t('settings.countBudgets'), value: budgets.length },
              { label: t('settings.countGoals'), value: goals.length },
              { label: t('settings.countTemplates'), value: templates.length },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-ink-faint">{item.label}</dt>
                <dd className="mt-1 font-display text-base font-semibold tabular-nums text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>

          {importMessage && (
            <p className="mt-3">
              <GlassChip tone={importError ? 'rose' : 'emerald'}>{importMessage}</GlassChip>
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <GlassButton
              variant="glass"
              size="sm"
              leftIcon={<Download className="size-4" aria-hidden="true" />}
              onClick={handleExportBackup}
            >
              {t('settings.exportBackup')}
            </GlassButton>
            <GlassButton
              variant="glass"
              size="sm"
              leftIcon={<Table2 className="size-4" aria-hidden="true" />}
              onClick={handleExportCsv}
            >
              {t('settings.exportReport')}
            </GlassButton>
            <GlassButton
              variant="glass"
              size="sm"
              leftIcon={<Upload className="size-4" aria-hidden="true" />}
              onClick={() => fileInputRef.current?.click()}
            >
              {t('settings.import')}
            </GlassButton>
            <input
              ref={fileInputRef}
              type="file"
              accept=".hamyon,.json,.txt,application/json,text/plain"
              className="hidden"
              aria-label={t('settings.import')}
              onChange={(event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) void handleImportFile(file)
              }}
            />
          </div>

          <div className="mt-5 flex flex-col gap-2.5 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-ink-faint">{t('settings.resetHint')}</p>
            <div className="flex flex-wrap gap-2">
              <GlassButton
                variant="glass"
                size="sm"
                leftIcon={<ArrowUpRight className="size-4" aria-hidden="true" />}
                onClick={() => navigate('/design')}
              >
                {t('settings.designLink')}
              </GlassButton>
              <GlassButton
                variant="glass"
                size="sm"
                leftIcon={<RotateCcw className="size-4" aria-hidden="true" />}
                onClick={handleReset}
              >
                {t('settings.reset')}
              </GlassButton>
              <GlassButton
                variant="danger"
                size="sm"
                leftIcon={<RotateCcw className="size-4" aria-hidden="true" />}
                onClick={() => setResetDataOpen(true)}
              >
                {t('settings.resetData')}
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </Reveal>

      <ConfirmDialog
        open={resetDataOpen}
        title={t('settings.resetData')}
        body={t('settings.resetDataBody')}
        confirmLabel={t('settings.resetData')}
        onClose={() => setResetDataOpen(false)}
        onConfirm={() => {
          resetAll()
          setImportMessage(t('settings.resetAllDone'))
          setImportError(false)
        }}
      />
    </div>
  )
}
