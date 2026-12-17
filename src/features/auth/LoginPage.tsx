import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Cloud, LoaderCircle, Lock, Mail, Wallet } from 'lucide-react'
import { GlassButton } from '../../components/ui/GlassButton'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassInput } from '../../components/ui/GlassInput'
import { Reveal } from '../../components/ui/Reveal'
import { isSupabaseConfigured } from '../../lib/supabase'
import { t } from '../../lib/i18n'
import { useAuthStore } from '../../store/auth'
import { useSkipLoginStore } from '../../store/skipLogin'

function mapAuthError(message: string | null): string | null {
  if (!message) return null
  if (/invalid login credentials/i.test(message)) return t('auth.errorInvalid')
  if (/email.*invalid|invalid.*email/i.test(message)) return t('auth.errorInvalidEmail')
  if (/failed to fetch|network/i.test(message)) return t('auth.errorNetwork')
  if (/already registered|already exists/i.test(message)) return t('auth.errorGeneric')
  return message
}

export function LoginPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)
  const busy = useAuthStore((state) => state.busy)
  const storeError = useAuthStore((state) => state.error)
  const signIn = useAuthStore((state) => state.signIn)
  const signUp = useAuthStore((state) => state.signUp)
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle)
  const setSkipped = useSkipLoginStore((state) => state.setSkipped)

  const location = useLocation()
  const returningFromOAuth =
    new URLSearchParams(location.search).has('code') ||
    location.hash.includes('access_token')
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    useAuthStore.getState().init()
  }, [])

  useEffect(() => {
    if (isSupabaseConfigured && initialized && user) {
      navigate('/', { replace: true })
    }
  }, [initialized, user, navigate])

  useEffect(() => {
    if (storeError) setError(mapAuthError(storeError))
  }, [storeError])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    if (mode === 'reset') {
      const { supabase } = await import('../../lib/supabase')
      if (!supabase) return
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (resetError) {
        setError(mapAuthError(resetError.message))
        return
      }
      setNotice(t('auth.resetSent'))
      return
    }
    const result =
      mode === 'signin' ? await signIn(email, password) : await signUp(email, password)
    if (result) {
      setError(mapAuthError(result))
      return
    }
    const currentUser = useAuthStore.getState().user
    if (currentUser) {
      navigate('/', { replace: true })
    } else {
      // Sign-up succeeded but email confirmation is pending.
      setNotice(t('auth.checkEmail'))
    }
  }

  async function handleGoogle() {
    setError(null)
    const result = await signInWithGoogle()
    if (result) setError(mapAuthError(result))
  }

  function continueLocally() {
    setSkipped(true)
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
              <Cloud className="ml-auto size-5 text-ink-faint" aria-hidden="true" />
            </div>

            {isSupabaseConfigured && (!initialized || returningFromOAuth) && !user ? (
              <div className="mt-8 flex flex-col items-center gap-3 py-6" role="status">
                <LoaderCircle className="size-6 animate-spin text-ink-faint" aria-hidden="true" />
                <p className="text-[13px] text-ink-muted">{t('auth.checking')}</p>
              </div>
            ) : !isSupabaseConfigured ? (
              <div className="mt-6 space-y-4">
                <h1 className="font-display text-xl font-semibold text-ink">
                  {t('auth.notConfiguredTitle')}
                </h1>
                <p className="text-[13px] leading-relaxed text-ink-muted">
                  {t('auth.notConfiguredBody')}
                </p>
                <GlassButton
                  variant="primary"
                  size="lg"
                  className="w-full rounded-full"
                  leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
                  onClick={() => navigate('/')}
                >
                  {t('design.backToApp')}
                </GlassButton>
              </div>
            ) : (
              <>
                <h1 className="mt-6 font-display text-[clamp(1.4rem,4vw,1.8rem)] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {mode === 'signin'
                    ? t('auth.title')
                    : mode === 'signup'
                      ? t('auth.signUpTitle')
                      : t('auth.resetTitle')}
                </h1>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
                  {mode === 'reset' ? t('auth.resetSubtitle') : t('auth.subtitle')}
                </p>

                <form onSubmit={(event) => void handleSubmit(event)} className="mt-5 space-y-3" noValidate>
                  <GlassInput
                    label={t('auth.email')}
                    icon={Mail}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="siz@mail.uz"
                    autoComplete="email"
                    autoFocus
                  />
                  {mode !== 'reset' && (
                  <GlassInput
                    label={t('auth.password')}
                    icon={Lock}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  />
                  )}

                  {error && (
                    <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[12px] font-medium text-rose-600 dark:text-rose-200" role="alert">
                      {error}
                    </p>
                  )}
                  {notice && (
                    <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-[12px] font-medium text-emerald-700 dark:text-emerald-200" role="status">
                      {notice}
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
                    {mode === 'signin'
                      ? t('auth.signIn')
                      : mode === 'signup'
                        ? t('auth.signUp')
                        : t('auth.resetSend')}
                  </GlassButton>
                </form>

                <div className="mt-4 flex items-center gap-3" aria-hidden="true">
                  <span className="h-px flex-1 bg-white/10" />
                  <span className="text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                    {t('auth.or')}
                  </span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                <GlassButton
                  variant="glass"
                  size="md"
                  className="mt-4 w-full rounded-full"
                  disabled={busy}
                  onClick={() => void handleGoogle()}
                >
                  Google
                </GlassButton>

                {mode === 'signin' && (
                  <p className="mt-3 text-center">
                    <button
                      type="button"
                      className="text-[12px] font-medium text-ink-faint underline-offset-2 outline-none hover:text-ink-soft focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
                      onClick={() => {
                        setMode('reset')
                        setError(null)
                        setNotice(null)
                      }}
                    >
                      {t('auth.forgotPassword')}
                    </button>
                  </p>
                )}

                <p className="mt-5 text-center text-[12px] text-ink-muted">
                  {mode === 'signin'
                    ? t('auth.noAccount')
                    : mode === 'signup'
                      ? t('auth.haveAccount')
                      : t('auth.haveAccount')}{' '}
                  <button
                    type="button"
                    className="font-semibold text-ink underline decoration-[rgb(var(--ring)/0.5)] underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
                    onClick={() => {
                      setMode(mode === 'signin' ? 'signup' : 'signin')
                      setError(null)
                      setNotice(null)
                    }}
                  >
                    {mode === 'signin'
                      ? t('auth.signUp')
                      : t('auth.signIn')}
                  </button>
                </p>

                <p className="mt-3 text-center">
                  <button
                    type="button"
                    className="text-[12px] font-medium text-ink-faint underline-offset-2 outline-none hover:text-ink-soft focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
                    onClick={continueLocally}
                  >
                    {t('auth.continueLocal')}
                  </button>
                </p>
              </>
            )}

            <p className="mt-6 text-center text-[11px] text-ink-faint">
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
