import { useEffect, useState } from 'react'
import { Hash, NotebookPen, StickyNote, Tag } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassModal } from '../../components/ui/GlassModal'
import { GlassTabs } from '../../components/ui/GlassTabs'
import {
  expenseCategories,
  incomeCategories,
  type Transaction,
  type TransactionType,
} from '../../data/finance'
import { formatMoney, formatUzDate } from '../../lib/format'
import { getIncomeSources, groupAmount, parseAmountInput, sourceRemainder, todayISO } from '../../lib/finance'
import { cn } from '../../lib/cn'
import { t } from '../../lib/i18n'
import { useFinanceStore, type TransactionInput } from '../../store/finance'
import { ChipPicker } from '../shared/ChipPicker'

export interface TransactionPreset {
  name?: string
  type?: TransactionType
  amount?: number
  categoryId?: string
  accountId?: string
  tag?: string
  sourceId?: string
}

interface TransactionModalProps {
  open: boolean
  onClose: () => void
  /** When set, the modal edits this transaction. */
  transaction?: Transaction | null
  preset?: TransactionPreset | null
  onSaved?: () => void
}

export function TransactionModal({
  open,
  onClose,
  transaction,
  preset,
  onSaved,
}: TransactionModalProps) {
  const accounts = useFinanceStore((s) => s.accounts)
  const allTransactions = useFinanceStore((s) => s.transactions)
  const addTransaction = useFinanceStore((s) => s.addTransaction)
  const updateTransaction = useFinanceStore((s) => s.updateTransaction)

  const editing = transaction ?? null
  const isEdit = Boolean(editing)

  const [type, setType] = useState<TransactionType>('expense')
  const [name, setName] = useState('')
  const [amountText, setAmountText] = useState('')
  const [categoryId, setCategoryId] = useState('food')
  const [accountId, setAccountId] = useState('uzcard')
  const [date, setDate] = useState(todayISO())
  const [note, setNote] = useState('')
  const [tag, setTag] = useState('')
  const [sourceId, setSourceId] = useState('')
  const [showAllSources, setShowAllSources] = useState(false)
  const [errors, setErrors] = useState<{ name?: string; amount?: string }>({})

  useEffect(() => {
    if (!open) return
    setErrors({})
    if (editing) {
      setType(editing.type)
      setName(editing.name)
      setAmountText(groupAmount(String(Math.abs(editing.amount))))
      setCategoryId(editing.categoryId)
      setAccountId(editing.accountId)
      setDate(editing.date)
      setNote(editing.note ?? '')
      setTag(editing.tag ?? '')
      setSourceId(editing.sourceId ?? '')
      setShowAllSources(false)
      return
    }
    const p = preset ?? {}
    const initialType = p.type ?? 'expense'
    setType(initialType)
    setName(p.name ?? '')
    setAmountText(p.amount ? groupAmount(String(Math.abs(p.amount))) : '')
    setCategoryId(p.categoryId ?? firstCategoryFor(initialType))
    setAccountId(p.accountId ?? accounts[0]?.id ?? 'uzcard')
    setDate(todayISO())
    setNote('')
    setTag(p.tag ?? '')
    setSourceId(p.sourceId ?? '')
    setShowAllSources(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing?.id])

  function changeType(next: string) {
    const nextType = next as TransactionType
    setType(nextType)
    setCategoryId((current) => {
      const list = nextType === 'income' ? incomeCategories : expenseCategories
      return list.some((c) => c.id === current) ? current : (list[0]?.id ?? 'other')
    })
  }

  const incomeSources = getIncomeSources(allTransactions).filter(
    (source) => source.root.id !== editing?.id,
  )
  const visibleSources = showAllSources ? incomeSources : incomeSources.slice(0, 5)
  const selectedRemainder = sourceId
    ? sourceRemainder(allTransactions, sourceId, editing?.id)
    : null
  const typedAmount = parseAmountInput(amountText)
  const sourceInsufficient =
    type === 'expense' &&
    sourceId !== '' &&
    selectedRemainder !== null &&
    typedAmount > 0 &&
    typedAmount > selectedRemainder

  function handleSave() {
    const amount = parseAmountInput(amountText)
    const nextErrors: { name?: string; amount?: string } = {}
    if (!name.trim()) nextErrors.name = t('form.nameError')
    if (amount <= 0) nextErrors.amount = t('form.amountError')
    if (type === 'expense' && sourceInsufficient) {
      nextErrors.amount = `${t('form.sourceInsufficient')} ${formatMoney(selectedRemainder ?? 0)}`
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const input: TransactionInput = {
      name,
      amount,
      type,
      categoryId,
      accountId,
      date: date || todayISO(),
      note,
      tag: tag.trim() || undefined,
      sourceId: sourceId || undefined,
    }
    if (editing) updateTransaction(editing.id, input)
    else addTransaction(input)
    onSaved?.()
    onClose()
  }

  const categoryOptions = (type === 'income' ? incomeCategories : expenseCategories).map((c) => ({
    id: c.id,
    label: t(c.labelKey),
    icon: c.icon,
    color: c.color,
  }))


  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={isEdit ? t('tx.editTitle') : t('tx.addTitle')}
      size="lg"
      footer={
        <>
          <GlassButton variant="ghost" size="sm" onClick={onClose}>
            {t('common.cancel')}
          </GlassButton>
          <GlassButton variant="primary" size="sm" onClick={handleSave}>
            {t('common.save')}
          </GlassButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <GlassTabs
            label={t('form.income') + ' / ' + t('form.expense')}
            value={type}
            onChange={changeType}
            items={[
              { id: 'expense', label: t('form.expense') },
              { id: 'income', label: t('form.income') },
            ]}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
          <GlassInput
            containerClassName="min-w-0"
            label={t('form.name')}
            icon={StickyNote}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('form.namePlaceholder')}
            error={errors.name}
            autoComplete="off"
          />
          <GlassInput
            containerClassName="min-w-0"
            label={t('form.amount')}
            icon={Hash}
            value={amountText}
            onChange={(e) => setAmountText(groupAmount(e.target.value))}
            placeholder={t('form.amountPlaceholder')}
            inputMode="numeric"
            error={errors.amount}
            trailing={<span className="text-xs font-semibold">so‘m</span>}
            autoComplete="off"
          />
        </div>

        <ChipPicker label={t('form.category')} options={categoryOptions} value={categoryId} onChange={setCategoryId} />

        <div className="grid gap-4 sm:grid-cols-2">
          <ChipPicker
            label={t('form.account')}
            columns={2}
            options={accounts.map((a) => ({ id: a.id, label: a.name }))}
            value={accountId}
            onChange={setAccountId}
          />
          <GlassInput
            containerClassName="min-w-0"
            label={t('form.date')}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="[color-scheme:light] dark:[color-scheme:dark]"
          />
        </div>

        <div>
          <GlassInput
            label={t('form.tag')}
            hint={t('form.tagHint')}
            icon={Tag}
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder={t('form.tagPlaceholder')}
            autoComplete="off"
            list="hamyon-tag-suggestions"
          />
          <datalist id="hamyon-tag-suggestions">
            {[...new Set(allTransactions.flatMap((tx) => (tx.tag ? [tx.tag] : [])))].map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-semibold text-ink-soft">
            {type === 'expense' ? t('form.sourceExpense') : t('form.sourceIncome')}
          </p>
          <div
            className={cn('flex flex-col gap-1.5', showAllSources && 'max-h-64 overflow-y-auto pr-1')}
            role="radiogroup"
            aria-label={type === 'expense' ? t('form.sourceExpense') : t('form.sourceIncome')}
          >
            <button
              type="button"
              role="radio"
              aria-checked={sourceId === ''}
              onClick={() => setSourceId('')}
              className={cn(
                'jelly flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]',
                sourceId === ''
                  ? 'border-[rgb(var(--ring)/0.5)] bg-[rgb(var(--ring)/0.14)] text-ink'
                  : 'border-hairline bg-white/[0.04] text-ink-muted hover:text-ink-soft',
              )}
            >
              <span>{type === 'expense' ? t('form.sourceNoneExpense') : t('form.sourceNoneIncome')}</span>
            </button>
            {visibleSources.map((source) => {
              const active = sourceId === source.root.id
              const remainder = sourceRemainder(allTransactions, source.root.id, editing?.id)
              return (
                <button
                  key={source.root.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSourceId(source.root.id)}
                  className={cn(
                    'jelly flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]',
                    active
                      ? 'border-[rgb(var(--ring)/0.5)] bg-[rgb(var(--ring)/0.14)] text-ink'
                      : 'border-hairline bg-white/[0.04] text-ink-muted hover:text-ink-soft',
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-semibold">{source.root.name}</span>
                    <span className="block text-[11px] tabular-nums text-ink-faint">
                      {formatUzDate(source.root.date)}
                      {source.root.tag ? ` · ${source.root.tag}` : ''}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'shrink-0 text-[13px] font-semibold tabular-nums',
                      remainder < 0
                        ? 'text-rose-500 dark:text-rose-300'
                        : 'text-ink-soft',
                    )}
                  >
                    {formatMoney(remainder)}
                  </span>
                </button>
              )
            })}
          </div>

          {incomeSources.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllSources((v) => !v)}
              className="mt-2 text-[12px] font-semibold text-ink-muted underline-offset-2 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
            >
              {showAllSources
                ? t('form.showLessIncomes')
                : `${t('form.showAllIncomes')} (${incomeSources.length})`}
            </button>
          )}

          {sourceInsufficient && selectedRemainder !== null && (
            <p className="mt-2 text-[12px] font-medium text-rose-500 dark:text-rose-300" role="alert">
              {t('form.sourceInsufficient')} {formatMoney(selectedRemainder)}
            </p>
          )}
        </div>

        <GlassInput
          label={t('form.note')}
          icon={NotebookPen}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('form.notePlaceholder')}
          autoComplete="off"
        />
      </div>
    </GlassModal>
  )
}

function firstCategoryFor(type: TransactionType): string {
  return type === 'income' ? 'salary' : 'food'
}
