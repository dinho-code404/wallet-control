import { ArrowUpRight, Plus, Trash2 } from 'lucide-react'
import { GlassButton } from '../../../components/ui/GlassButton'
import { GlassCard } from '../../../components/ui/GlassCard'
import { SectionHeading } from '../SectionHeading'
import { t } from '../../../lib/i18n'

export function ButtonsSection() {
  return (
    <section>
      <SectionHeading index="03" title={t('design.buttonsTitle')} body={t('design.buttonsBody')} />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <GlassCard padding="md" className="sm:p-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
            {t('design.variants')}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <GlassButton variant="primary" rightIcon={<ArrowUpRight className="size-4" />}>
              {t('design.primary')}
            </GlassButton>
            <GlassButton variant="glass" leftIcon={<Plus className="size-4" />}>
              {t('design.glass')}
            </GlassButton>
            <GlassButton variant="ghost">{t('design.ghost')}</GlassButton>
            <GlassButton variant="danger" leftIcon={<Trash2 className="size-4" />}>
              {t('design.danger')}
            </GlassButton>
          </div>

          <div className="my-6 h-px bg-gradient-to-r from-white/20 via-white/5 to-transparent" />

          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
            {t('design.sizes')}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <GlassButton variant="glass" size="sm">
              {t('design.small')}
            </GlassButton>
            <GlassButton variant="glass" size="md">
              {t('design.medium')}
            </GlassButton>
            <GlassButton variant="glass" size="lg">
              {t('design.large')}
            </GlassButton>
          </div>
        </GlassCard>

        <GlassCard padding="md" className="sm:p-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
            {t('design.states')}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <GlassButton variant="primary" loading>
              {t('common.loading')}
            </GlassButton>
            <GlassButton variant="glass" disabled>
              {t('design.disabled')}
            </GlassButton>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <GlassButton variant="primary" size="icon" aria-label={t('design.add')}>
              <Plus className="size-5" />
            </GlassButton>
            <GlassButton variant="glass" size="icon" aria-label={t('design.add')}>
              <Plus className="size-5" />
            </GlassButton>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ink">{t('design.floatingAdd')}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                {t('design.floatingAddBody')}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-sm border border-white/10 bg-white/[0.04] p-3">
            <p className="font-mono text-[10px] leading-relaxed text-ink-muted">
              hover → feTurbulence + feDisplacementMap · 6px
            </p>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}
