import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogIn, LogOut, Menu, Plus, Search, Wallet, X } from 'lucide-react'
import { cn } from '../lib/cn'
import { t } from '../lib/i18n'
import { navSections, findNavItem } from './navigation'
import { GlassCard } from '../components/ui/GlassCard'
import { GlassButton } from '../components/ui/GlassButton'
import { ThemeToggle } from '../components/ui/ThemeToggle'
import { TransactionModal } from '../features/transactions/TransactionModal'
import { currentMonthKey, monthKeyOf } from '../lib/finance'
import { useFinanceStore } from '../store/finance'
import { useSettingsStore } from '../store/settings'
import { isSupabaseConfigured } from '../lib/supabase'
import { useAuthStore } from '../store/auth'
import { useSkipLoginStore } from '../store/skipLogin'
import { signOutAndClearLocal } from '../lib/sync'

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate()
  const authUser = useAuthStore((state) => state.user)
  const displayName = useSettingsStore((state) => state.displayName)
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'H'
  const operationsCount = useFinanceStore(
    (state) =>
      state.transactions.filter((tx) => monthKeyOf(tx.date) === currentMonthKey()).length,
  )
  return (
    <div className="flex h-full min-h-0 flex-col">
      <Link
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
      >
        <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
          <span
            className="absolute inset-0 rounded-full opacity-70 blur-md"
            style={{ background: 'var(--grad-primary)' }}
            aria-hidden="true"
          />
          <Wallet className="relative size-5 text-white" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-display text-[17px] font-semibold leading-tight text-ink">
            {t('app.name')}
          </span>
          <span className="block truncate text-[10px] uppercase tracking-[0.18em] text-ink-faint">
            {t('app.tagline')}
          </span>
        </span>
      </Link>

      <nav className="mt-5 min-h-0 flex-1 space-y-6 overflow-y-auto pr-1" aria-label={t('shell.menu')}>
        {navSections.map((section) => (
          <div key={section.label}>
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
              {section.label}
            </p>
            <ul className="mt-2 space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'jelly group relative flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-[13px] font-semibold',
                          'outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]',
                          isActive
                            ? 'bg-[rgb(var(--ink)/0.1)] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                            : 'text-ink-muted hover:bg-[rgb(var(--ink)/0.05)] hover:text-ink-soft',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={cn(
                              'absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full transition-opacity duration-300',
                              isActive ? 'opacity-100' : 'opacity-0',
                            )}
                            style={{ backgroundImage: 'var(--grad-primary)' }}
                            aria-hidden="true"
                          />
                          <span
                            className={cn(
                              'grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-200',
                              isActive
                                ? 'text-ink'
                                : 'text-ink-faint group-hover:text-ink-soft',
                            )}
                          >
                            <Icon className="size-[18px]" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.to === '/operations' && operationsCount > 0 ? (
                            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold tabular-nums text-rose-500 ring-1 ring-inset ring-rose-500/25 dark:text-rose-300">
                              {operationsCount}
                            </span>
                          ) : item.badge ? (
                            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold tabular-nums text-rose-500 ring-1 ring-inset ring-rose-500/25 dark:text-rose-300">
                              {item.badge}
                            </span>
                          ) : null}
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-4 rounded-xl border border-hairline bg-white/[0.04] p-2.5">
        <div className="flex items-center gap-2.5">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white shadow-[0_6px_16px_-8px_rgba(124,58,237,0.9)]"
            style={{ backgroundImage: 'var(--grad-primary)' }}
            aria-hidden="true"
          >
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-semibold text-ink">
              {displayName || t('shell.userName')}
            </span>
            <span className="block truncate text-[10px] text-ink-faint">{t('shell.userHint')}</span>
          </span>
          {authUser ? (
            <button
              type="button"
              aria-label={t('auth.signOut')}
              title={t('auth.signOut')}
              onClick={() => void signOutAndClearLocal()}
              className="grid size-8 shrink-0 place-items-center rounded-full border border-hairline text-ink-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
            </button>
          ) : isSupabaseConfigured ? (
            <button
              type="button"
              aria-label={t('auth.signIn')}
              title={t('auth.signIn')}
              onClick={() => {
                onNavigate?.()
                navigate('/login')
              }}
              className="grid size-8 shrink-0 place-items-center rounded-full border border-hairline text-ink-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
            >
              <LogIn className="size-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="rounded-full border border-hairline px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
              {t('shell.badgeDemo')}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const current = findNavItem(location.pathname)
  const pageTitle = current?.label ?? t('app.name')

  const authUser = useAuthStore((state) => state.user)
  const authInitialized = useAuthStore((state) => state.initialized)
  const skipLogin = useSkipLoginStore((state) => state.skipped)

  useEffect(() => {
    if (!isSupabaseConfigured || !authInitialized) return
    if (!authUser && !skipLogin) {
      navigate('/login', { replace: true })
    }
  }, [authInitialized, authUser, skipLogin, navigate])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <div className="min-h-dvh lg:pl-[296px]">
      <aside className="fixed inset-y-3 left-4 z-30 hidden w-[268px] lg:block">
        <GlassCard level={1} radius="lg" padding="sm" sheen={false} className="h-full">
          <SidebarContent />
        </GlassCard>
      </aside>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label={t('shell.closeMenu')}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t('shell.menu')}
              className="absolute bottom-3 left-3 top-3 w-[min(320px,86vw)]"
              initial={{ x: -32, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -32, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26, mass: 0.8 }}
            >
              <GlassCard level={1} radius="lg" padding="sm" sheen={false} className="h-full">
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label={t('shell.closeMenu')}
                  className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full border border-hairline bg-white/[0.06] text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)]"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
                <SidebarContent onNavigate={() => setMenuOpen(false)} />
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-3 z-20 px-3 sm:px-6 lg:px-8">
          <GlassCard
            level={1}
            radius="lg"
            padding="none"
            sheen={false}
            className="rounded-2xl"
          >
            <div className="flex items-center gap-2 p-2 pl-2.5 sm:gap-3 sm:pl-4">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label={t('shell.openMenu')}
                className="grid size-10 shrink-0 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-[rgb(var(--ink)/0.07)] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)] lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-semibold leading-tight text-ink sm:text-base">
                  {pageTitle}
                </p>
                <p className="hidden text-[10px] uppercase tracking-[0.16em] text-ink-faint sm:block">
                  {t('app.tagline')}
                </p>
              </div>

              <form
                className="glass-3 ml-auto hidden h-10 w-full max-w-xs items-center gap-2 rounded-full px-3.5 md:flex xl:max-w-sm"
                onSubmit={(event) => {
                  event.preventDefault()
                  const q = searchValue.trim()
                  navigate(q ? `/operations?q=${encodeURIComponent(q)}` : '/operations')
                }}
              >
                <Search className="size-4 shrink-0 text-ink-faint" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder={t('shell.searchPlaceholder')}
                  aria-label={t('shell.searchPlaceholder')}
                  className="h-full min-w-0 flex-1 bg-transparent text-[13px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-ink-faint"
                />
                <kbd className="hidden rounded-md border border-hairline bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-ink-faint lg:block">
                  ⌘K
                </kbd>
              </form>

              <div className="ml-auto flex shrink-0 items-center gap-1.5 md:ml-0">
                <span className="hidden md:block">
                  <ThemeToggle />
                </span>
                <GlassButton
                  variant="ghost"
                  size="icon"
                  plain
                  aria-label={t('shell.notifications')}
                  title={t('shell.notifications')}
                  className="relative"
                  onClick={() => navigate('/budget')}
                >
                  <Bell className="size-[18px]" aria-hidden="true" />
                  <span className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-rose-400 ring-2 ring-[var(--bg-base)]" />
                </GlassButton>
                <GlassButton
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus className="size-4" aria-hidden="true" />}
                  className="rounded-full"
                  onClick={() => setQuickAddOpen(true)}
                >
                  <span className="hidden sm:inline">{t('shell.quickAdd')}</span>
                </GlassButton>
              </div>
            </div>
          </GlassCard>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[90rem] flex-1 px-3 pb-10 pt-3 outline-none sm:px-6 sm:pb-12 sm:pt-5 lg:px-8"
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16, scale: 0.994 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 190, damping: 23, mass: 0.8 }}
          >
            <Outlet />
          </motion.div>
        </main>

        <footer className="mx-auto w-full max-w-[90rem] px-3 pb-6 sm:px-6 lg:px-8">
          <p className="text-[11px] text-ink-faint">
            {t('app.name')} · {t('dashboard.demoNote')}
          </p>
        </footer>
      </div>

      <TransactionModal open={quickAddOpen} onClose={() => setQuickAddOpen(false)} />
    </div>
  )
}
