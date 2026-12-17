import {
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  SunMoon,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { GlassButton } from '../../../components/ui/GlassButton'
import { GlassCard } from '../../../components/ui/GlassCard'
import { GlassChip } from '../../../components/ui/GlassChip'
import { Reveal } from '../../../components/ui/Reveal'
import { t } from '../../../lib/i18n'
import { formatMoney } from '../../../lib/format'
import { trackLiquidPointer } from '../../../lib/liquid'
import { useSettingsStore } from '../../../store/settings'

const accounts = [
  { name: 'Uzcard', tail: '4210', color: '#9dd2a6' },
  { name: 'Humo', tail: '8891', color: '#5ec99a' },
  { name: 'Naqd', tail: '', color: '#cdb46b' },
]

export function Hero() {
  const theme = useSettingsStore((state) => state.theme)
  const toggleTheme = useSettingsStore((state) => state.toggleTheme)
  const reduceMotion = useReducedMotion()

  function scrollToTokens() {
    document
      .getElementById('tokens')
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <section className="grid items-center gap-10 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-20">
      <div>
        <Reveal>
          <GlassChip tone="blue" className="mb-6 py-1.5 shadow-[0_0_30px_-10px_rgba(139,92,246,0.8)]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t('design.eyebrow')}
          </GlassChip>
        </Reveal>

        <Reveal delay={0.05}>
          <h1 className="font-display text-[clamp(2.7rem,7.4vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-ink text-lift">
            {t('design.heroLine1')}
            <br />
            <span className="text-aurora">{t('design.heroLine2')}</span>
          </h1>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft">
            {t('design.heroBody')}
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <GlassButton
              variant="primary"
              size="lg"
              rightIcon={<ArrowUpRight className="size-4" aria-hidden="true" />}
              onClick={scrollToTokens}
            >
              {t('common.viewComponents')}
            </GlassButton>
            <GlassButton
              variant="ghost"
              size="lg"
              leftIcon={<SunMoon className="size-4" aria-hidden="true" />}
              onClick={toggleTheme}
            >
              {t('design.switchTheme')}
              <span className="sr-only">({theme})</span>
            </GlassButton>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-9 font-display text-[11px] uppercase tracking-[0.2em] text-ink-faint">
            {t('design.heroMeta')}
          </p>
        </Reveal>
      </div>

      <Reveal delay={0.12}>
        <GlassCard
          level={2}
          radius="xl"
          padding="none"
          interactive
          liquidEdge
          className="liquid-surface group relative"
          onPointerMove={trackLiquidPointer}
        >
          <div
            className="pointer-events-none absolute -right-20 -top-28 size-64 rounded-full opacity-70 blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.75), transparent 70%)' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 size-60 rounded-full opacity-50 blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.65), transparent 70%)' }}
            aria-hidden="true"
          />
          <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" aria-hidden="true" />

          <div className="relative z-10 p-6 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/10">
                  <Wallet className="size-4 text-white" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {t('design.balanceLabel')}
                  </p>
                  <p className="text-[11px] text-ink-faint">{t('design.thisMonth')}</p>
                </div>
              </div>
              <GlassChip tone="neutral" dot>
                {t('app.demo')}
              </GlassChip>
            </div>

            <div className="mt-6 flex flex-wrap items-end gap-3">
              <p className="font-display text-[clamp(2rem,5.4vw,2.7rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ink text-lift">
                {formatMoney(12_450_000)}
              </p>
              <GlassChip tone="emerald" className="mb-1">
                <TrendingUp className="size-3" aria-hidden="true" />
                +8,2%
              </GlassChip>
            </div>

            <div className="my-6 h-px bg-gradient-to-r from-white/20 via-white/10 to-transparent" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <ArrowDownLeft className="size-3.5 text-emerald-400" aria-hidden="true" />
                  {t('design.income')}
                </p>
                <p className="mt-1 font-display text-sm font-semibold tabular-nums text-ink">
                  {formatMoney(9_200_000)}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <ArrowUpRight className="size-3.5 text-rose-400" aria-hidden="true" />
                  {t('design.expense')}
                </p>
                <p className="mt-1 font-display text-sm font-semibold tabular-nums text-ink">
                  {formatMoney(4_860_000)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {accounts.map((account) => (
                <span
                  key={account.name}
                  className="glass-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold text-ink-soft"
                >
                  <span
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: account.color }}
                    aria-hidden="true"
                  />
                  {account.name}
                  {account.tail && <span className="text-ink-faint">•• {account.tail}</span>}
                </span>
              ))}
            </div>

            <p className="mt-5 text-right text-[10px] uppercase tracking-[0.18em] text-ink-faint">
              {t('design.demoData')}
            </p>
          </div>
        </GlassCard>
      </Reveal>
    </section>
  )
}
