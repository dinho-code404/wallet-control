import { useEffect, useState } from 'react'
import { Bookmark, Check, Plus, Tag, Trash2, Zap } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassModal } from '../../components/ui/GlassModal'
import { GlassTabs } from '../../components/ui/GlassTabs'
import { Reveal } from '../../components/ui/Reveal'
import {
  categoryById,
  expenseCategories,
  incomeCategories,
  type Template,
  type TransactionType,
} from '../../data/finance'
import { formatMoney } from '../../lib/format'
import { groupAmount, parseAmountInput } from '../../lib/finance'
import { t } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { useFinanceStore } from '../../store/finance'
import { ChipPicker } from '../shared/ChipPicker'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { EmptyState } from '../shared/EmptyState'

export function SavedPage() {
  const templates = useFinanceStore((s) => s.templates)
  const accounts = useFinanceStore((s) => s.accounts)
  const addTemplate = useFinanceStore((s) => s.addTemplate)
  const deleteTemplate = useFinanceStore((s) => s.deleteTemplate)
  const addTransaction = useFinanceStore((s) => s.addTransaction)

  const [modalOpen, setModalOpen] = useState(false)
  const [deleting, setDeleting] = useState<Template | null>(null)
  const [usedId, setUsedId] = useState<string | null>(null)

  const [type, setType] = useState<TransactionType>('expense')
  const [name, setName] = useState('')
  const [amountText, setAmountText] = useState('')
  const [categoryId, setCategoryId] = useState('food')
  const [accountId, setAccountId] = useState('uzcard')
  const [tag, setTag] = useState('')
  const [errors, setErrors] = useState<{ name?: string; amount?: string }>({})

  useEffect(() => {
    if (!usedId) return
    const timeout = window.setTimeout(() => setUsedId(null), 2200)
    return () => window.clearTimeout(timeout)
  }, [usedId])

  const accountName = (id: string) => accounts.find((a) => a.id === id)?.name ?? id

  function openAdd() {
    setType('expense')
    setName('')
    setAmountText('')
    setCategoryId('food')
    setAccountId(accounts[0]?.id ?? 'uzcard')
    setTag('')
    setErrors({})
    setModalOpen(true)
  }

  function changeType(next: string) {
    const nextType = next as TransactionType
    setType(nextType)
    setCategoryId((current) => {
      const list = nextType === 'income' ? incomeCategories : expenseCategories
      return list.some((c) => c.id === current) ? current : (list[0]?.id ?? 'other')
    })
  }

  function handleSave() {
    const amount = parseAmountInput(amountText)
    const nextErrors: { name?: string; amount?: string } = {}
    if (!name.trim()) nextErrors.name = t('form.nameError')
    if (amount <= 0) nextErrors.amount = t('form.amountError')
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    addTemplate({ name, type, amount, categoryId, accountId, tag: tag.trim() || undefined })
    setModalOpen(false)
  }

  function handleUse(template: Template) {
    addTransaction({
      name: template.name,
      amount: template.amount,
      type: template.type,
      categoryId: template.categoryId,
      accountId: template.accountId,
      tag: template.tag,
      date: new Date().toISOString().slice(0, 10),
    })
    setUsedId(template.id)
  }

  const categoryOptions = (type === 'income' ? incomeCategories : expenseCategories).map((c) => ({
    id: c.id,
    label: t(c.labelKey),
    icon: c.icon,
    color: c.color,
  }))

  return (
    <div className="space-y-4 sm:space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-start justify-between gap-3 px-1">
          <div>
            <h1 className="font-display text-[clamp(1.15rem,4.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {t('shell.saved')}
            </h1>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink-muted">{t('saved.body')}</p>
          </div>
          <GlassButton
            variant="primary"
            size="lg"
            leftIcon={<Plus className="size-4" aria-hidden="true" />}
            onClick={openAdd}
            className="rounded-full"
          >
            {t('saved.newTemplate')}
          </GlassButton>
        </div>
      </Reveal>

      {templates.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyState
            icon={Bookmark}
            title={t('saved.emptyTitle')}
            body={t('saved.emptyBody')}
            action={
              <GlassButton
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-4" aria-hidden="true" />}
                onClick={openAdd}
              >
                {t('saved.addTitle')}
              </GlassButton>
            }
          />
        </Reveal>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {templates.map((template, index) => {
            const category = categoryById(template.categoryId)
            const Icon = category.icon
            const used = usedId === template.id
            const income = template.type === 'income'
            return (
              <Reveal key={template.id} delay={0.04 + index * 0.03}>
                <GlassCard level={2} padding="md" interactive className="h-full">
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-hairline bg-white/[0.05]"
                      style={{ color: category.color }}
                    >
                      <Icon className="size-[18px]" aria-hidden="true" />
                    </span>
                    <GlassButton
                      variant="ghost"
                      size="icon"
                      plain
                      aria-label={t('common.delete')}
                      title={t('common.delete')}
                      className="size-8 rounded-lg hover:text-rose-500"
                      onClick={() => setDeleting(template)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </GlassButton>
                  </div>

                  <p className="mt-3 truncate font-display text-[15px] font-semibold text-ink">
                    {template.name}
                  </p>
                  <p
                    className={cn(
                      'mt-1 font-display text-lg font-semibold tabular-nums',
                      income ? 'text-emerald-500 dark:text-emerald-300' : 'text-ink',
                    )}
                  >
                    {income ? '+' : '−'}
                    {formatMoney(template.amount)}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <GlassChip tone={category.tone}>{t(category.labelKey)}</GlassChip>
                    {template.tag && (
                      <GlassChip tone="neutral" icon={<Tag className="size-3" aria-hidden="true" />}>
                        {template.tag}
                      </GlassChip>
                    )}
                    <span className="text-[11px] text-ink-faint">{accountName(template.accountId)}</span>
                  </div>

                  <div className="mt-4 border-t border-hairline pt-4">
                    <GlassButton
                      variant={used ? 'glass' : 'primary'}
                      size="sm"
                      className="w-full rounded-full"
                      leftIcon={
                        used ? (
                          <Check className="size-4" aria-hidden="true" />
                        ) : (
                          <Zap className="size-4" aria-hidden="true" />
                        )
                      }
                      onClick={() => handleUse(template)}
                    >
                      {used ? t('saved.used') : t('common.use')}
                    </GlassButton>
                    <p className="mt-2 text-center text-[10px] text-ink-faint">{t('saved.todayNote')}</p>
                  </div>
                </GlassCard>
              </Reveal>
            )
          })}
        </div>
      )}

      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t('saved.addTitle')}
        size="lg"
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
          <GlassTabs
            label={t('form.income') + ' / ' + t('form.expense')}
            value={type}
            onChange={changeType}
            items={[
              { id: 'expense', label: t('form.expense') },
              { id: 'income', label: t('form.income') },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <GlassInput
              containerClassName="min-w-0"
              label={t('form.name')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('form.namePlaceholder')}
              error={errors.name}
              autoComplete="off"
            />
            <GlassInput
              containerClassName="min-w-0"
              label={t('form.amount')}
              value={amountText}
              onChange={(e) => setAmountText(groupAmount(e.target.value))}
              placeholder="35 000"
              inputMode="numeric"
              error={errors.amount}
              trailing={<span className="text-xs font-semibold">so‘m</span>}
              autoComplete="off"
            />
          </div>
          <ChipPicker label={t('form.category')} options={categoryOptions} value={categoryId} onChange={setCategoryId} />
          <ChipPicker
            label={t('form.account')}
            columns={2}
            options={accounts.map((a) => ({ id: a.id, label: a.name }))}
            value={accountId}
            onChange={setAccountId}
          />
          <GlassInput
            label={t('form.tag')}
            hint={t('form.tagHint')}
            icon={Tag}
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder={t('form.tagPlaceholder')}
            autoComplete="off"
          />
        </div>
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('saved.deleteTitle')}
        body={t('goal.deleteBody')}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteTemplate(deleting.id)
        }}
      />
    </div>
  )
}
