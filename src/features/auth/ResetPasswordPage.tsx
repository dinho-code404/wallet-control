import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, LoaderCircle, Lock, ShieldAlert, Wallet } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassInput } from '../../components/ui/GlassInput'
import { Reveal } from '../../components/ui/Reveal'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { t } from '../../lib/i18n'
import { useAuthStore } from '../../store/auth'

/**
 * Landing page for the password-recovery email link.
 * Supabase establishes a recovery session from the URL; the user then
 * sets a fresh password, after which the app takes over (sync included).
 */
export function ResetPasswordPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [recoveryReady, setRecoveryReady] = useState(false)

  useEffect(() => {
    useAuthStore.getState().init()
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) setRecoveryReady(true)
    })
    supabase.auth.getSession().then(({ data: sessionData }) => {
      if (sessionData.session) setRecoveryReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const hasSession = recoveryReady || Boolean(user)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!supabase) return
    if (password.length < 6) {
      setError(t('settings.passwordTooShort'))
      return
    }
    setBusy(true)
    setError(null)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (updateError) {
      setError(updateError.message)
      return
    }
    navigate('/', { replace: true })
  }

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
              <span className="relative grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
                <span
                  className="absolute inset-0 rounded-full opacity-70 blur-md"
                  style={{ background: 'var(--grad-primary)' }}
                  aria-hidden="true"
                />
                <Wallet className="relative size-5 text-white" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-semibold leading-tight text-ink">
                  {t('app.name')}
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-ink-faint">
                  {t('auth.cloudSync')}
                </p>
              </div>
            </div>

            {!isSupabaseConfigured ? (
              <div className="mt-6">
                <h1 className="font-display text-xl font-semibold text-ink">
                  {t('auth.notConfiguredTitle')}
                </h1>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                  {t('auth.notConfiguredBody')}
                </p>
              </div>
            ) : !initialized || !hasSession ? (
              <div className="mt-8 flex flex-col items-center gap-3 py-4" role="status">
                <ShieldAlert className="size-6 text-ink-faint" aria-hidden="true" />
                <p className="max-w-xs text-center text-[13px] leading-relaxed text-ink-muted">
                  {initialized ? t('auth.resetInvalid') : t('auth.checking')}
                </p>
                <Link
                  to="/login"
                  className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-soft underline-offset-2 hover:text-ink"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {t('auth.backToSignIn')}
                </Link>
              </div>
            ) : (
              <>
                <h1 className="mt-6 font-display text-[clamp(1.4rem,4vw,1.8rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {t('auth.resetTitle')}
                </h1>
                <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3" noValidate>
                  <GlassInput
                    label={t('auth.resetNewPassword')}
                    icon={Lock}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    autoFocus
                  />
                  {error && (
                    <p
                      className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[12px] font-medium text-rose-600 dark:text-rose-200"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}
                  <GlassButton
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full rounded-full"
                    loading={busy}
                    disabled={busy}
                    leftIcon={
                      busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : undefined
                    }
                  >
                    {t('auth.resetSubmit')}
                  </GlassButton>
                </form>
              </>
            )}
          </div>
        </GlassCard>
      </Reveal>
    </div>
  )
}
