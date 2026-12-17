import { ArrowUpRight, Home, Search, TrendingUp, Wallet } from 'lucide-react'
import { GlassCard } from '../../../components/ui/GlassCard'
import { SectionHeading } from '../SectionHeading'
import { formatMoney } from '../../../lib/format'
import { t, type MessageKey } from '../../../lib/i18n'

const navItems: Array<{ icon: typeof Home; labelKey: MessageKey; active: boolean; width: string }> = [
  { icon: Home, labelKey: 'design.navHome', active: true, width: 'w-20' },
  { icon: Wallet, labelKey: 'design.navAccounts', active: false, width: 'w-16' },
  { icon: TrendingUp, labelKey: 'design.navStats', active: false, width: 'w-24' },
]

const bars = [38, 62, 45, 78, 56, 88, 70]

export function LayersSection() {
  return (
    <section>
      <SectionHeading index="02" title={t('design.layersTitle')} body={t('design.layersBody')} />

      <div className="grid gap-5 md:grid-cols-3">
        <GlassCard level={1} padding="md" interactive liquidEdge className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              glass-1
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
              01
            </span>
          </div>
          <h3 className="mt-3 font-display text-base font-semibold text-ink">{t('design.layer1')}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{t('design.layer1Body')}</p>

          <div className="mt-5 space-y-1.5">
            {navItems.map(({ icon: Icon, labelKey, active, width }) => (
              <div
                key={labelKey}
                className={`flex items-center gap-2.5 rounded-sm px-2.5 py-2 ${
                  active ? 'border border-white/20 bg-white/10' : ''
                }`}
              >
                <Icon
                  className={`size-3.5 ${active ? 'text-ink' : 'text-ink-faint'}`}
                  aria-hidden="true"
                />
                <span
                  className={`h-1.5 rounded-full ${width} ${
                    active ? 'bg-white/50' : 'bg-white/20'
                  }`}
                />
                <span className="sr-only">{t(labelKey)}</span>
              </div>
            ))}
          </div>

          <p className="mt-auto pt-5 font-mono text-[10px] text-ink-faint">
            blur(24px) · border / 14%
          </p>
        </GlassCard>

        <GlassCard level={2} padding="md" interactive liquidEdge className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              glass-2
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
              02
            </span>
          </div>
          <h3 className="mt-3 font-display text-base font-semibold text-ink">{t('design.layer2')}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{t('design.layer2Body')}</p>

          <div className="mt-5 rounded-md border border-white/10 bg-white/[0.05] p-3">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-faint">
              {t('design.expense')}
            </p>
            <p className="mt-1 font-display text-xl font-semibold tabular-nums text-ink">
              {formatMoney(4_860_000)}
            </p>
            <div className="mt-3 flex h-10 items-end gap-1.5" aria-hidden="true">
              {bars.map((height, index) => (
                <div
                  key={index}
                  className="flex-1 rounded-t-[3px] bg-gradient-to-t from-emerald-700/25 to-lime-300/80"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>

          <p className="mt-auto pt-5 font-mono text-[10px] text-ink-faint">
            blur(16px) · inset highlight
          </p>
        </GlassCard>

        <GlassCard level={3} padding="md" interactive liquidEdge className="flex flex-col">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              glass-3
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
              03
            </span>
          </div>
          <h3 className="mt-3 font-display text-base font-semibold text-ink">{t('design.layer3')}</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{t('design.layer3Body')}</p>

          <div className="mt-5 space-y-2.5">
            <div className="glass-3 flex h-9 items-center gap-2 rounded-sm px-3">
              <Search className="size-3.5 text-ink-faint" aria-hidden="true" />
              <span className="text-[11px] text-ink-faint">{t('design.searchShort')}</span>
            </div>
            <div className="btn-primary flex h-9 items-center justify-center gap-1.5 rounded-sm text-[11px] font-semibold text-white">
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              {t('design.addTransaction')}
            </div>
            <div className="flex gap-2">
              <span className="glass-3 rounded-full px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                {t('design.food')}
              </span>
              <span className="glass-3 rounded-full px-2.5 py-1 text-[10px] font-semibold text-ink-soft">
                {t('design.transport')}
              </span>
            </div>
          </div>

          <p className="mt-auto pt-5 font-mono text-[10px] text-ink-faint">
            blur(10px) · pressed inner shadow
          </p>
        </GlassCard>
      </div>
    </section>
  )
}
