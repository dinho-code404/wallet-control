import { useState } from 'react'
import { CalendarDays, Plus, Target, Trash2 } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassModal } from '../../components/ui/GlassModal'
import { GlassProgress } from '../../components/ui/GlassProgress'
import { GlassSwitch } from '../../components/ui/GlassSwitch'
import { Reveal } from '../../components/ui/Reveal'
import type { Goal } from '../../data/finance'
import { formatMoney, formatUzDate } from '../../lib/format'
import { groupAmount, parseAmountInput, todayISO } from '../../lib/finance'
import { t } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { useFinanceStore } from '../../store/finance'
import { ConfirmDialog } from '../shared/ConfirmDialog'
import { ChipPicker } from '../shared/ChipPicker'
import { EmptyState } from '../shared/EmptyState'

function monthlyNeeded(goal: Goal): number | null {
  if (!goal.deadline) return null
  const deadline = new Date(`${goal.deadline}T00:00:00`)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const months = Math.max(
    1,
    (deadline.getFullYear() - now.getFullYear()) * 12 +
      (deadline.getMonth() - now.getMonth()) +
      1,
  )
  const remaining = goal.target - goal.current
  if (remaining <= 0) return 0
  return Math.ceil(remaining / months)
}

export function GoalsPage() {
  const goals = useFinanceStore((s) => s.goals)
  const accounts = useFinanceStore((s) => s.accounts)
  const addTransaction = useFinanceStore((s) => s.addTransaction)
  const addGoal = useFinanceStore((s) => s.addGoal)
  const contributeToGoal = useFinanceStore((s) => s.contributeToGoal)
  const deleteGoal = useFinanceStore((s) => s.deleteGoal)

  const [addOpen, setAddOpen] = useState(false)
  const [name, setName] = useState('')
  const [targetText, setTargetText] = useState('')
  const [deadline, setDeadline] = useState('')
  const [nameError, setNameError] = useState<string | undefined>()
  const [targetError, setTargetError] = useState<string | undefined>()

  const [contributing, setContributing] = useState<Goal | null>(null)
  const [linkTx, setLinkTx] = useState(false)
  const [linkAccountId, setLinkAccountId] = useState('')
  const [amountText, setAmountText] = useState('')
  const [amountError, setAmountError] = useState<string | undefined>()

  const [deleting, setDeleting] = useState<Goal | null>(null)

  function openAdd() {
    setName('')
    setTargetText('')
    setDeadline('')
    setNameError(undefined)
    setTargetError(undefined)
    setAddOpen(true)
  }

  function handleAdd() {
    const target = parseAmountInput(targetText)
    let valid = true
    if (!name.trim()) {
      setNameError(t('form.nameError'))
      valid = false
    }
    if (target <= 0) {
      setTargetError(t('form.amountError'))
      valid = false
    }
    if (!valid) return
    addGoal({ name, target, deadline })
    setAddOpen(false)
  }

  function handleContribute() {
    const amount = parseAmountInput(amountText)
    if (!contributing || amount <= 0) {
      setAmountError(t('form.amountError'))
      return
    }
    contributeToGoal(contributing.id, amount)
    if (linkTx) {
      addTransaction({
        name: `${contributing.name} \u00b7 ${t('goal.contribute').toLocaleLowerCase()}`,
        amount,
        type: 'expense',
        categoryId: 'transfer',
        accountId: linkAccountId || accounts[0]?.id || '',
        date: todayISO(),
      })
    }
    setContributing(null)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-start justify-between gap-3 px-1">
          <div>
            <h1 className="font-display text-[clamp(1.15rem,4.8vw,2.15rem)] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {t('shell.goals')}
            </h1>
            <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-ink-muted">{t('goal.body')}</p>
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
      </Reveal>

      {goals.length === 0 ? (
        <Reveal delay={0.05}>
          <EmptyState
            icon={Target}
            title={t('goal.emptyTitle')}
            body={t('goal.emptyBody')}
            action={
              <GlassButton
                variant="primary"
                size="sm"
                leftIcon={<Plus className="size-4" aria-hidden="true" />}
                onClick={openAdd}
              >
                {t('goal.addTitle')}
              </GlassButton>
            }
          />
        </Reveal>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal, index) => {
            const ratio = goal.target > 0 ? goal.current / goal.target : 0
            const percent = Math.round(ratio * 100)
            const completed = goal.current >= goal.target
            const perMonth = monthlyNeeded(goal)
            return (
              <Reveal key={goal.id} delay={0.04 + index * 0.04}>
                <GlassCard level={2} padding="md" interactive className="relative h-full overflow-hidden">
                  <div
                    className="pointer-events-none absolute -right-14 -top-16 size-40 rounded-full opacity-20 blur-3xl"
                    style={{ backgroundImage: 'var(--grad-primary)' }}
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="grid size-10 shrink-0 place-items-center rounded-full text-white"
                          style={{ backgroundImage: 'var(--grad-primary)' }}
                        >
                          <Target className="size-[18px]" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-ink">{goal.name}</p>
                          {goal.deadline && (
                            <p className="flex items-center gap-1 text-[11px] text-ink-faint">
                              <CalendarDays className="size-3" aria-hidden="true" />
                              {formatUzDate(goal.deadline)}
                            </p>
                          )}
                        </div>
                      </div>
                      {completed ? (
                        <GlassChip tone="emerald">{t('goal.completed')}</GlassChip>
                      ) : (
                        <GlassChip tone="blue">{percent}%</GlassChip>
                      )}
                    </div>

                    <div className="mt-5">
                      <GlassProgress value={goal.current} max={goal.target} showValue={false} />
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
                      <div>
                        <dt className="text-ink-faint">{t('goal.current')}</dt>
                        <dd className="mt-0.5 font-display text-[15px] font-semibold text-ink tabular-nums">
                          {formatMoney(goal.current)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-faint">{t('goal.remaining')}</dt>
                        <dd
                          className={cn(
                            'mt-0.5 font-display text-[15px] font-semibold tabular-nums',
                            completed ? 'text-emerald-500 dark:text-emerald-300' : 'text-ink',
                          )}
                        >
                          {formatMoney(Math.max(0, goal.target - goal.current))}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-1.5 text-[11px] text-ink-faint">
                      {t('form.amount')}: {formatMoney(goal.target)}
                      {perMonth && !completed
                        ? ` · ${formatMoney(perMonth)} ${t('goal.perMonth')}`
                        : ''}
                    </p>

                    <div className="mt-4 flex items-center gap-2 border-t border-hairline pt-4">
                      <GlassButton
                        variant="primary"
                        size="sm"
                        disabled={completed}
                        leftIcon={<Plus className="size-4" aria-hidden="true" />}
                        onClick={() => {
                          setContributing(goal)
                          setAmountText('')
                          setAmountError(undefined)
                          setLinkTx(false)
                          setLinkAccountId(accounts[0]?.id ?? '')
                        }}
                        className="flex-1"
                      >
                        {t('goal.contribute')}
                      </GlassButton>
                      <GlassButton
                        variant="ghost"
                        size="icon"
                        plain
                        aria-label={t('common.delete')}
                        title={t('common.delete')}
                        className="size-9 rounded-xl hover:text-rose-500"
                        onClick={() => setDeleting(goal)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </GlassButton>
                    </div>
                  </div>
                </GlassCard>
              </Reveal>
            )
          })}
        </div>
      )}

      <GlassModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title={t('goal.addTitle')}
        size="md"
        footer={
          <>
            <GlassButton variant="ghost" size="sm" onClick={() => setAddOpen(false)}>
              {t('common.cancel')}
            </GlassButton>
            <GlassButton variant="primary" size="sm" onClick={handleAdd}>
              {t('common.save')}
            </GlassButton>
          </>
        }
      >
        <div className="space-y-4">
          <GlassInput
            label={t('goal.name')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('goal.namePlaceholder')}
            error={nameError}
            autoComplete="off"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <GlassInput
              containerClassName="min-w-0"
              label={t('goal.target')}
              value={targetText}
              onChange={(e) => setTargetText(groupAmount(e.target.value))}
              placeholder="10 000 000"
              inputMode="numeric"
              error={targetError}
              trailing={<span className="text-xs font-semibold">so‘m</span>}
              autoComplete="off"
            />
            <GlassInput
              containerClassName="min-w-0"
              label={t('goal.deadline')}
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="[color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
        </div>
      </GlassModal>

      <GlassModal
        open={Boolean(contributing)}
        onClose={() => setContributing(null)}
        title={contributing ? `${t('goal.contributeTitle')} · ${contributing.name}` : ''}
        size="sm"
        footer={
          <>
            <GlassButton variant="ghost" size="sm" onClick={() => setContributing(null)}>
              {t('common.cancel')}
            </GlassButton>
            <GlassButton variant="primary" size="sm" onClick={handleContribute}>
              {t('common.save')}
            </GlassButton>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <GlassInput
            label={t('form.amount')}
            value={amountText}
            onChange={(e) => setAmountText(groupAmount(e.target.value))}
            placeholder="500 000"
            inputMode="numeric"
            error={amountError}
            trailing={<span className="text-xs font-semibold">so‘m</span>}
            autoComplete="off"
          />
          <GlassSwitch
            checked={linkTx}
            onChange={setLinkTx}
            label={t('goal.linkTx')}
            hint={t('goal.linkTxHint')}
          />
          {linkTx && (
            <ChipPicker
              label={t('form.account')}
              columns={2}
              options={accounts.map((a) => ({ id: a.id, label: a.name }))}
              value={linkAccountId}
              onChange={setLinkAccountId}
            />
          )}
        </div>
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('goal.deleteTitle')}
        body={t('goal.deleteBody')}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) deleteGoal(deleting.id)
        }}
      />
    </div>
  )
}
