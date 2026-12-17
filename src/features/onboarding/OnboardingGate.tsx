import { useEffect, useRef, useState, type FormEvent } from 'react'
import { UserRound, Wallet } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassInput } from '../../components/ui/GlassInput'
import { GlassModal } from '../../components/ui/GlassModal'
import { t } from '../../lib/i18n'
import { useSettingsStore } from '../../store/settings'
import { useLocation } from 'react-router-dom'

/**
 * First-run gate: asks for a display name before the app becomes usable.
 * The modal cannot be dismissed (no X, Escape/backdrop are no-ops) until a
 * name is saved; it never reappears once a name is stored.
 */
export function OnboardingGate() {
  const location = useLocation()
  const displayName = useSettingsStore((state) => state.displayName)
  const setDisplayName = useSettingsStore((state) => state.setDisplayName)
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | undefined>()
  const inputRef = useRef<HTMLInputElement>(null)

  const open =
    displayName.trim() === '' &&
    location.pathname !== '/login' &&
    location.pathname !== '/admin' &&
    location.pathname !== '/reset-password'

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open])

  if (!open) return null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const name = value.trim()
    if (!name) {
      setError(t('onboarding.error'))
      inputRef.current?.focus()
      return
    }
    setDisplayName(name)
  }

  return (
    <GlassModal
      open={open}
      onClose={() => undefined}
      closable={false}
      title={t('onboarding.title')}
      description={t('onboarding.body')}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex items-center gap-3 rounded-2xl border border-hairline bg-white/[0.04] px-3.5 py-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full text-white"
            style={{ backgroundImage: 'var(--grad-primary)' }}
            aria-hidden="true"
          >
            <Wallet className="size-5" aria-hidden="true" />
          </span>
          <p className="text-[12px] leading-relaxed text-ink-muted">
            {t('app.name')} {'\u00b7'} {t('app.tagline')}
          </p>
        </div>

        <GlassInput
          ref={inputRef}
          label={t('onboarding.nameLabel')}
          icon={UserRound}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            if (error) setError(undefined)
          }}
          placeholder={t('onboarding.placeholder')}
          error={error}
          autoComplete="name"
          autoFocus
        />

        <GlassButton type="submit" variant="primary" size="lg" className="w-full rounded-full">
          {t('onboarding.continue')}
        </GlassButton>
      </form>
    </GlassModal>
  )
}
