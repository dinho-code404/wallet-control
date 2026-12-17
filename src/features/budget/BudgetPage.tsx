import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2, Wallet } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassModal } from '../../components/ui/GlassModal'
import { GlassProgress } from '../../components/ui/GlassProgress'
import { Reveal } from '../../components/ui/Reveal'
import { categoryById, expenseCategories, type Budget } from '../../data/finance'
import { formatMoney } from '../../lib/format'
import { budgetRows, groupAmount, monthKeyOffset, monthLabel, parseAmountInput } from '../../lib/finance'
import { t } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { useFinanceStore } from '../../store/finance'
import { ChipPicker } from '../shared/ChipPicker'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { EmptyState } from '../shared/EmptyState'

export function BudgetPage() {
  const budgets = useFinanceStore((s) => s.budgets)
  const transactions = useFinanceStore((s) => s.transactions)
  const upsertBudget = useFinanceStore((s) => s.upsertBudget)
  const deleteBudget = useFinanceStore((s) => s.deleteBudget)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Budget | null>(null)
  const [deleting, setDeleting] = useState<Budget | null>(null)
  const [monthOffset, setMonthOffset] = useState(0)
  const [categoryId, setCategoryId] = useState('food')
  const [limitText, setLimitText] = useState('')
  const [limitError, setLimitError] = useState<string | undefined>()

  const selectedMonth = monthKeyOffset(monthOffset)
  const rows = budgetRows(budgets, transactions, selectedMonth)
  const totalLimit = rows.reduce((sum, r) => sum + r.limit, 0)
  const totalSpent = rows.reduce((sum, r) => sum + r.spent, 0)
  const overCount = rows.filter((r) => r.ratio >= 1).length

  function openAdd() {
    setEditing(null)
    setCategoryId(expenseCategories.find((c) => !budgets.some((b) => b.categoryId === c.id))?.id ?? 'food')
    setLimitText('')
    setLimitError(undefined)
    setModalOpen(true)
  }

  function openEdit(budget: Budget) {
    setEditing(budget)
    setCategoryId(budget.categoryId)
    setLimitText(groupAmount(String(budget.limit)))
    setLimitError(undefined)
    setModalOpen(true)
  }

  function handleSave() {
    const limit = parseAmountInput(limitText)
    if (limit <= 0) {
      setLimitError(t('form.amountError'))
      return
    }
    upsertBudget(categoryId, limit)
    setModalOpen(false)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-start justify-between gap-3 px-1">
          <div>
            <h1 className="font-display text-[clamp(1.15rem,4.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {t('shell.budget')}
            </h1>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink-muted">{t('budget.body')}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="glass-3 flex items-center gap-1 rounded-full p-1">
              <GlassButton
                variant="ghost"
                size="icon"
                plain
                aria-label={t('budget.month')}
                title={t('budget.month')}
                className="size-8 rounded-full"
                disabled={monthOffset <= -11}
                onClick={() => setMonthOffset((o) => Math.max(-11, o - 1))}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </GlassButton>
              <span className="min-w-[7.5rem] text-center text-[12px] font-semibold tabular-nums text-ink">
                {monthLabel(selectedMonth)} {selectedMonth.slice(0, 4)}
              </span>
              <GlassButton
                variant="ghost"
                size="icon"
                plain
                aria-label={t('budget.month')}
                title={t('budget.month')}
                className="size-8 rounded-full"
                disabled={monthOffset >= 0}
                onClick={() => setMonthOffset((o) => Math.min(0, o + 1))}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </GlassButton>
            </div>
            <GlassButton
              variant="primary"
              size="md"
              leftIcon={<Plus className="size-4" aria-hidden="true" />}
              onClick={openAdd}
              className="rounded-full"
            >
              {t('common.add')}
            </GlassButton>
          </div>
        </div>
      </Reveal>

      {rows.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyState
            icon={Wallet}
            title={t('budget.emptyTitle')}
            body={t('budget.emptyBody')}
            action={
              <GlassButton
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-4" aria-hidden="true" />}
                onClick={openAdd}
              >
                {t('budget.addTitle')}
              </GlassButton>
            }
          />
        </Reveal>
      ) : (
        <>
          <Reveal delay={0.03}>
            <GlassCard level={2} padding="md" className="relative overflow-hidden">
              <div
                className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full opacity-25 blur-3xl"
                style={{ backgroundImage: 'var(--grad-primary)' }}
                aria-hidden="true"
              />
              <div className="relative grid gap-5 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    {t('budget.totalLimit')}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold text-ink tabular-nums">
                    {formatMoney(totalLimit)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    {t('budget.totalSpent')}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold text-ink tabular-nums">
                    {formatMoney(totalSpent)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                    {t('budget.totalLeft')}
                  </p>
                  <p
                    className={cn(
                      'mt-2 font-display text-xl font-semibold tabular-nums',
                      totalLimit - totalSpent < 0
                        ? 'text-rose-500 dark:text-rose-300'
                        : 'text-ink',
                    )}
                  >
                    {formatMoney(totalLimit - totalSpent)}
                  </p>
                </div>
              </div>
              <div className="relative mt-4">
                <GlassProgress value={totalSpent} max={totalLimit || 1} size="sm" />
              </div>
              {overCount > 0 && (
                <p className="relative mt-3">
                  <GlassChip tone="rose">
                    {overCount} {t('budget.over')}
                  </GlassChip>
                </p>
              )}
            </GlassCard>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((row, index) => {
              const category = categoryById(row.categoryId)
              const Icon = category.icon
              const over = row.ratio >= 1
              const percent = Math.round(row.ratio * 100)
              return (
                <Reveal key={row.id} delay={0.04 + index * 0.03}>
                  <GlassCard level={2} padding="md" className="h-full">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="grid size-9 shrink-0 place-items-center rounded-full border border-hairline bg-white/[0.05]"
                          style={{ color: category.color }}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-ink">
                            {t(category.labelKey)}
                          </p>
                          <p className="text-[11px] text-ink-faint">
                            {t('budget.limit')}: {formatMoney(row.limit)}
                          </p>
                        </div>
                      </div>
                      <GlassChip tone={over ? 'rose' : row.ratio >= 0.8 ? 'amber' : 'emerald'}>
                        {percent}%
                      </GlassChip>
                    </div>

                    <div className="mt-4">
                      <GlassProgress value={row.spent} max={row.limit} showValue={false} size="sm" />
                    </div>

                    <div className="mt-3 space-y-1 text-[12px]">
                      <p className="tabular-nums text-ink-muted">
                        <span className="font-display text-[13px] font-semibold text-ink">
                          {formatMoney(row.spent)}
                        </span>{' '}
                        / {formatMoney(row.limit)}
                      </p>
                      <p
                        className={cn(
                          'font-medium tabular-nums',
                          over ? 'text-rose-500 dark:text-rose-300' : 'text-ink-faint',
                        )}
                      >
                        {over
                          ? `${formatMoney(Math.abs(row.remaining))} ${t('budget.over')}`
                          : `${formatMoney(row.remaining)} ${t('budget.remaining')}`}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-end gap-1 border-t border-hairline pt-3">
                      <GlassButton
                        variant="ghost"
                        size="sm"
                        leftIcon={<Pencil className="size-3.5" aria-hidden="true" />}
                        onClick={() => openEdit(row)}
                      >
                        {t('common.edit')}
                      </GlassButton>
                      <GlassButton
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 className="size-3.5" aria-hidden="true" />}
                        className="hover:text-rose-500"
                        onClick={() => setDeleting(row)}
                      >
                        {t('common.delete')}
                      </GlassButton>
                    </div>
                  </GlassCard>
                </Reveal>
              )
            })}
          </div>
        </>
      )}

      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('budget.editTitle') : t('budget.addTitle')}
        size="md"
        footer={
          <>
            <GlassButton variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </GlassButton>
            <GlassButton variant="primary" size="sm" onClick={handleSave}>
              {t('common.save')}
            </GlassButton>
          </>
        }
      >
        <div className="space-y-4">
          <ChipPicker
            label={t('budget.category')}
            options={expenseCategories.map((c) => ({
              id: c.id,
              label: t(c.labelKey),
              icon: c.icon,
              color: c.color,
            }))}
            value={categoryId}
            onChange={setCategoryId}
          />
          <GlassInput
            label={t('budget.limit')}
            value={limitText}
            onChange={(e) => setLimitText(groupAmount(e.target.value))}
            placeholder="1 000 000"
            inputMode="numeric"
            error={limitError}
            trailing={<span className="text-xs font-semibold">so‘m</span>}
            autoComplete="off"
          />
        </div>
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('budget.deleteTitle')}
        body={t('budget.deleteBody')}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteBudget(deleting.id)
        }}
      />
    </div>
  )
}
