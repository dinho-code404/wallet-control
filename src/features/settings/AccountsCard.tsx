import { useState } from 'react'
import { Pencil, Plus, Trash2, Wallet } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassChip } from '../../components/ui/GlassChip'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassModal } from '../../components/ui/GlassModal'
import type { Account } from '../../data/finance'
import { formatMoney } from '../../lib/format'
import { accountBalance, groupAmount, parseAmountInput } from '../../lib/finance'
import { t } from '../../lib/i18n'
import { useFinanceStore } from '../../store/finance'
import { ConfirmDialog } from '../shared/ConfirmDialog'

export function AccountsCard() {
  const accounts = useFinanceStore((s) => s.accounts)
  const transactions = useFinanceStore((s) => s.transactions)
  const addAccount = useFinanceStore((s) => s.addAccount)
  const updateAccount = useFinanceStore((s) => s.updateAccount)
  const deleteAccount = useFinanceStore((s) => s.deleteAccount)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Account | null>(null)
  const [name, setName] = useState('')
  const [openingText, setOpeningText] = useState('')
  const [nameError, setNameError] = useState<string | undefined>()
  const [deleting, setDeleting] = useState<Account | null>(null)
  const [blocked, setBlocked] = useState(false)

  function openAdd() {
    setEditing(null)
    setName('')
    setOpeningText('')
    setNameError(undefined)
    setBlocked(false)
    setModalOpen(true)
  }

  function openEdit(account: Account) {
    setEditing(account)
    setName(account.name)
    setOpeningText(groupAmount(String(account.openingBalance)))
    setNameError(undefined)
    setBlocked(false)
    setModalOpen(true)
  }

  function handleSave() {
    if (!name.trim()) {
      setNameError(t('form.nameError'))
      return
    }
    const opening = parseAmountInput(openingText)
    if (editing) updateAccount(editing.id, { name, openingBalance: opening })
    else addAccount(name, opening)
    setModalOpen(false)
  }

  return (
    <GlassCard level={2} padding="md">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-[rgb(var(--ink)/0.06)] text-ink-soft">
          <Wallet className="size-4" aria-hidden="true" />
        </span>
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
          {t('settings.accounts')}
        </h2>
        <GlassButton
          variant="glass"
          size="sm"
          className="ml-auto rounded-full"
          leftIcon={<Plus className="size-3.5" aria-hidden="true" />}
          onClick={openAdd}
        >
          {t('settings.addAccount')}
        </GlassButton>
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-ink-muted">{t('settings.accountsBody')}</p>

      {blocked && (
        <p className="mt-3">
          <GlassChip tone="rose">{t('settings.deleteAccountBlocked')}</GlassChip>
        </p>
      )}

      <ul className="mt-4 space-y-2">
        {accounts.map((account) => (
          <li
            key={account.id}
            className="flex items-center gap-3 rounded-xl border border-hairline bg-white/[0.04] px-3.5 py-3"
          >
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full text-white"
              style={{ backgroundImage: 'var(--grad-primary)' }}
              aria-hidden="true"
            >
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-ink">{account.name}</p>
              <p className="truncate text-[11px] tabular-nums text-ink-faint">
                {t('settings.openingBalance')}: {formatMoney(account.openingBalance)}
              </p>
            </div>
            <span className="shrink-0 text-right">
              <span className="block text-[10px] uppercase tracking-[0.12em] text-ink-faint">
                {t('settings.accountBalance')}
              </span>
              <span className="block font-display text-[15px] font-semibold tabular-nums text-ink">
                {formatMoney(accountBalance(account, transactions))}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-1">
              <GlassButton
                variant="ghost"
                size="icon"
                plain
                aria-label={t('common.edit')}
                title={t('common.edit')}
                className="size-8 rounded-lg"
                onClick={() => openEdit(account)}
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
                  setBlocked(false)
                  setDeleting(account)
                }}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </GlassButton>
            </span>
          </li>
        ))}
      </ul>

      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('settings.editAccount') : t('settings.addAccount')}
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
        <div className="grid gap-4 sm:grid-cols-2">
          <GlassInput
            label={t('settings.accountName')}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('settings.accountNamePlaceholder')}
            error={nameError}
            autoComplete="off"
            containerClassName="min-w-0"
          />
          <GlassInput
            label={t('settings.openingBalance')}
            value={openingText}
            onChange={(e) => setOpeningText(groupAmount(e.target.value))}
            placeholder="0"
            inputMode="numeric"
            trailing={<span className="text-xs font-semibold">so‘m</span>}
            autoComplete="off"
            containerClassName="min-w-0"
          />
        </div>
      </GlassModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={t('settings.deleteAccount')}
        body={t('settings.deleteAccountBody')}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return
          const ok = deleteAccount(deleting.id)
          if (!ok) setBlocked(true)
        }}
      />
    </GlassCard>
  )
}
