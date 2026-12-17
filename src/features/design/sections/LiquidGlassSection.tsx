import { lazy, Suspense, useState } from 'react'
import { Layers3, MousePointerClick, Plus, Sparkles } from 'lucide-react'
import { GlassCard } from '../../../components/ui/GlassCard'
import { GlassChip } from '../../../components/ui/GlassChip'
import { LiquidGlass } from '../../../components/ui/LiquidGlass'
import { formatMoney } from '../../../lib/format'
import { t } from '../../../lib/i18n'
import { SectionHeading } from '../SectionHeading'

const FluidGlass = lazy(() => import('../../../components/ui/FluidGlass'))

const fluidShapes = ['lens', 'blob', 'pill', 'torus', 'diamond'] as const

export function LiquidGlassSection() {
  const [tapped, setTapped] = useState(false)
  const [shape, setShape] = useState<string>('lens')

  return (
    <section>
      <SectionHeading index="08" title={t('design.liquidTitle')} body={t('design.liquidBody')} />

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard level={2} padding="md" className="relative flex flex-col overflow-hidden">
          <div
            className="pointer-events-none absolute -left-16 top-10 size-48 rounded-full opacity-40 blur-3xl"
            style={{ backgroundImage: 'var(--grad-primary)' }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-10 bottom-0 size-40 rounded-full bg-[rgb(var(--c-honey))] opacity-20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                {t('design.liquidRefract')}
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
                {t('design.liquidRefractBody')}
              </p>
            </div>
            <Sparkles className="size-4 shrink-0 text-ink-faint" aria-hidden="true" />
          </div>

          <div className="relative mt-8 flex flex-1 flex-col items-start justify-center gap-4 pb-2">
            <LiquidGlass cornerRadius={22} padding="12px 18px" displacementScale={60}>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                {t('dashboard.totalBalance')}
              </span>
              <span className="mt-0.5 block font-display text-2xl font-semibold leading-none tracking-[-0.03em] text-ink tabular-nums">
                {formatMoney(24_850_000)}
              </span>
            </LiquidGlass>

            <LiquidGlass
              cornerRadius={999}
              padding="10px 18px"
              displacementScale={44}
              elasticity={0.2}
              onClick={() => setTapped(true)}
            >
              <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Plus className="size-4" aria-hidden="true" />
                {tapped ? t('design.liquidTapped') : t('design.liquidTap')}
              </span>
            </LiquidGlass>
          </div>

          <p className="relative mt-4 flex items-center gap-1.5 text-[10px] text-ink-faint">
            <MousePointerClick className="size-3.5" aria-hidden="true" />
            {t('design.liquidElasticBody')}
          </p>
        </GlassCard>

        <GlassCard level={2} padding="md" className="relative flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold text-ink">
                {t('design.liquidFluidTitle')}
              </p>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">
                {t('design.liquidFluidBody')}
              </p>
            </div>
            <Layers3 className="size-4 shrink-0 text-ink-faint" aria-hidden="true" />
          </div>

          <div className="relative mt-3 h-[310px] w-full">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-xs text-ink-faint">
                  {t('design.liquidFluidHint')}
                </div>
              }
            >
              <FluidGlass
                size={238}
                shape={shape as (typeof fluidShapes)[number]}
                shapes={[...fluidShapes]}
                text=""
                color="#eafff0"
                refraction={1.0}
                dispersion={0.38}
                reflection={0.42}
                frost={0.18}
                tint={0.16}
                shadow={0.34}
                elevation={0.5}
                wobble={0.8}
                spin={0.3}
                interaction="drag"
                onShapeChange={(next) => setShape(next)}
              />
            </Suspense>
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <span className="font-display text-[26px] font-semibold tracking-[-0.03em] text-ink">
                Hamyon
              </span>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <GlassChip tone="emerald">
              {t('design.liquidShape')}: {shape}
            </GlassChip>
            <p className="text-[10px] text-ink-faint">{t('design.liquidFluidHint')}</p>
          </div>
        </GlassCard>
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-ink-faint">{t('design.liquidCredits')}</p>
    </section>
  )
}
