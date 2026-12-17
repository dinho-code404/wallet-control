import { Layers, Palette, Type } from 'lucide-react'
import { GlassCard } from '../../../components/ui/GlassCard'
import { SectionHeading } from '../SectionHeading'
import { t } from '../../../lib/i18n'

const palette = [
  { name: 'Sage', varName: '--c-sage' },
  { name: 'Mint', varName: '--c-mint' },
  { name: 'Moss', varName: '--c-moss' },
  { name: 'Fern', varName: '--c-fern' },
  { name: 'Honey', varName: '--c-honey' },
]

const surfaces = [
  { className: 'glass-1', name: 'Glass-1', detail: 'blur 30px · 7%' },
  { className: 'glass-2', name: 'Glass-2', detail: 'blur 26px · 9%' },
  { className: 'glass-3', name: 'Glass-3', detail: 'blur 16px · 13%' },
]

const radii = [
  { token: 'xs', value: '10px' },
  { token: 'sm', value: '14px' },
  { token: 'md', value: '20px' },
  { token: 'lg', value: '28px' },
  { token: 'xl', value: '36px' },
  { token: '2xl', value: '48px' },
]

export function TokensSection() {
  return (
    <section id="tokens" className="scroll-mt-28">
      <SectionHeading index="01" title={t('design.tokensTitle')} body={t('design.tokensBody')} />

      <div className="grid gap-5 lg:grid-cols-3">
        <GlassCard padding="md" className="lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <Palette className="size-4 text-ink-muted" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-ink">{t('design.palette')}</h3>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {palette.map((color) => (
              <div key={color.varName} className="group/color">
                <div
                  className="relative flex h-24 items-end overflow-hidden rounded-md border border-white/20 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-transform duration-300 ease-liquid group-hover/color:-translate-y-0.5"
                  style={{ backgroundColor: `rgb(var(${color.varName}))` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/10" />
                  <span className="relative text-[11px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                    {color.name}
                  </span>
                </div>
                <p className="mt-2 truncate font-mono text-[10px] text-ink-faint">{color.varName}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {['--bg-base', '--ink', '--glass-1-bg', '--scrim'].map((token) => (
              <span
                key={token}
                className="rounded-xs border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-ink-muted"
              >
                {token}
              </span>
            ))}
          </div>
        </GlassCard>

        <GlassCard padding="md">
          <div className="flex items-center gap-2.5">
            <Layers className="size-4 text-ink-muted" aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold text-ink">{t('design.surfaces')}</h3>
          </div>

          <div className="mt-5 space-y-3">
            {surfaces.map((surface) => (
              <div key={surface.name} className="flex items-center gap-3">
                <div className={`${surface.className} h-11 w-14 shrink-0 rounded-sm`} />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">{surface.name}</p>
                  <p className="truncate font-mono text-[10px] text-ink-faint">{surface.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard padding="md" className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Type className="size-4 text-ink-muted" aria-hidden="true" />
              <h3 className="font-display text-sm font-semibold text-ink">{t('design.typography')}</h3>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-ink-faint">
              Space Grotesk · 400—700
            </span>
          </div>

          <p className="mt-5 font-display text-[clamp(1.8rem,4vw,2.5rem)] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ink">
            1 500 000 <span className="text-lg font-medium text-ink-muted">so&apos;m</span>
          </p>
          <p className="mt-4 font-display text-lg font-medium text-ink-soft">
            {t('design.typographySample')}
          </p>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
            {t('design.typographyBody')}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
            {[
              { label: 'Display', sample: 'Aa', className: 'font-display text-2xl' },
              { label: 'Sans', sample: 'Aa', className: 'font-sans text-2xl' },
              { label: 'Tabular', sample: '0123', className: 'font-display text-xl tabular-nums' },
            ].map((item) => (
              <div key={item.label}>
                <p className={`${item.className} font-semibold text-ink`}>{item.sample}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard padding="md">
          <h3 className="font-display text-sm font-semibold text-ink">{t('design.radii')}</h3>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {radii.map((radius) => (
              <div key={radius.token}>
                <div
                  className="h-11 border border-white/20 bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                  style={{ borderRadius: `var(--radius-${radius.token})` }}
                />
                <p className="mt-1.5 font-mono text-[10px] text-ink-faint">{radius.value}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </section>
  )
}
