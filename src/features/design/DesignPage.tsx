import { ArrowLeft, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassCard } from '../../components/ui/GlassCard'
import { GlassSwitch } from '../../components/ui/GlassSwitch'
import { Reveal } from '../../components/ui/Reveal'
import { ThemeToggle } from '../../components/ui/ThemeToggle'
import { useSettingsStore } from '../../store/settings'
import { t } from '../../lib/i18n'
import { Hero } from './sections/Hero'
import { TokensSection } from './sections/TokensSection'
import { LayersSection } from './sections/LayersSection'
import { ButtonsSection } from './sections/ButtonsSection'
import { InputsSection } from './sections/InputsSection'
import { NavigationSection } from './sections/NavigationSection'
import { FeedbackSection } from './sections/FeedbackSection'
import { OverlaySection } from './sections/OverlaySection'
import { LiquidGlassSection } from './sections/LiquidGlassSection'

export function DesignPage() {
  const reduceTransparency = useSettingsStore((state) => state.reduceTransparency)
  const setReduceTransparency = useSettingsStore((state) => state.setReduceTransparency)

  return (
    <div className="relative min-h-dvh">
      <a
        href="#main"
        className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full border border-white/20 bg-[var(--bg-elevated)] px-4 py-2 text-sm font-semibold text-ink transition-transform focus:translate-y-0"
      >
        {t('design.skipToContent')}
      </a>

      <header className="sticky top-3 z-40 mx-auto w-full max-w-shell px-gutter sm:px-8">
        <GlassCard level={1} radius="lg" padding="none" sheen={false} className="rounded-full">
          <div className="flex items-center justify-between gap-3 py-2 pl-3 pr-2 sm:pl-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="relative grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]">
                <span
                  className="absolute inset-0 rounded-full opacity-70 blur-md"
                  style={{ background: 'var(--grad-primary)' }}
                  aria-hidden="true"
                />
                <Wallet className="relative size-[18px] text-white" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-[15px] font-semibold leading-tight text-ink">
                  {t('app.name')}
                </p>
                <p className="truncate text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                  <span className="hidden min-[380px]:inline">{t('app.tagline')}</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                to="/"
                className="hidden items-center gap-1.5 rounded-full border border-hairline bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring)/0.8)] sm:flex"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                {t('design.backToApp')}
              </Link>
              <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-3 pr-1.5 md:flex">
                <span className="text-[11px] font-medium text-ink-muted">
                  {t('design.reduceTransparency')}
                </span>
                <GlassSwitch
                  checked={reduceTransparency}
                  onChange={setReduceTransparency}
                  hint={t('design.reduceTransparency')}
                />
              </span>
              <span className="md:hidden">
                <GlassSwitch
                  checked={reduceTransparency}
                  onChange={setReduceTransparency}
                  hint={t('design.reduceTransparency')}
                />
              </span>
              <ThemeToggle />
            </div>
          </div>
        </GlassCard>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-shell px-gutter pb-4 outline-none sm:px-8">
        <Hero />

        <div className="space-y-20 sm:space-y-28">
          <Reveal>
            <TokensSection />
          </Reveal>
          <Reveal>
            <LayersSection />
          </Reveal>
          <Reveal>
            <ButtonsSection />
          </Reveal>
          <Reveal>
            <InputsSection />
          </Reveal>
          <Reveal>
            <NavigationSection />
          </Reveal>
          <Reveal>
            <FeedbackSection />
          </Reveal>
          <Reveal>
            <OverlaySection />
          </Reveal>
          <Reveal>
            <LiquidGlassSection />
          </Reveal>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-shell px-gutter pb-10 sm:px-8">
        <div className="mt-20 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="size-2 rounded-full shadow-[0_0_12px_rgba(139,92,246,0.9)]"
              style={{ background: 'var(--grad-primary)' }}
              aria-hidden="true"
            />
            <p className="max-w-xl text-xs leading-relaxed text-ink-muted">
              {t('design.footerNote')}
            </p>
          </div>
          <p className="shrink-0 font-display text-[11px] tracking-wide text-ink-faint">
            {t('design.footerBrand')}
          </p>
        </div>
      </footer>
    </div>
  )
}
