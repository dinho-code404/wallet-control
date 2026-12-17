import { useState } from 'react'
import { Bus, CalendarDays, CalendarRange, Clock, Home, Smartphone, Sparkles, Sun, Utensils, Zap } from 'lucide-react'
import { GlassCard } from '../../../components/ui/GlassCard'
import { GlassChip, type GlassChipTone } from '../../../components/ui/GlassChip'
import { GlassTabs } from '../../../components/ui/GlassTabs'
import { SectionHeading } from '../SectionHeading'
import { t, type MessageKey } from '../../../lib/i18n'

const tabs = [
  { id: 'day', label: t('design.day'), icon: Sun },
  { id: 'week', label: t('design.week'), icon: CalendarDays },
  { id: 'month', label: t('design.month'), icon: CalendarRange },
  { id: 'year', label: t('design.year'), icon: Clock },
]

const tabCopy: Record<string, MessageKey> = {
  day: 'design.dayBody',
  week: 'design.weekBody',
  month: 'design.monthBody',
  year: 'design.yearBody',
}

const chips: Array<{ label: string; tone: GlassChipTone; icon: typeof Utensils }> = [
  { label: t('design.food'), tone: 'emerald', icon: Utensils },
  { label: t('design.transport'), tone: 'cyan', icon: Bus },
  { label: t('design.housing'), tone: 'violet', icon: Home },
  { label: t('design.utilities'), tone: 'amber', icon: Zap },
  { label: t('design.mobile'), tone: 'rose', icon: Smartphone },
]

export function NavigationSection() {
  const [tab, setTab] = useState('day')

  return (
    <section>
      <SectionHeading index="05" title={t('design.navTitle')} body={t('design.navBody')} />

      <GlassCard padding="md" className="sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <GlassTabs items={tabs} value={tab} onChange={setTab} label={t('design.navTitle')} />
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-ink-faint">
            <Sparkles className="size-3 text-accent" aria-hidden="true" />
            drag · snap · 480ms
          </span>
        </div>

        <div className="mt-5 rounded-md border border-white/10 bg-white/[0.04] p-4 sm:p-5">
          <p className="text-sm leading-relaxed text-ink-soft">{t(tabCopy[tab] ?? 'design.dayBody')}</p>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
            {t('design.chipsTitle')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map(({ label, tone, icon: Icon }) => (
              <GlassChip key={label} tone={tone} icon={<Icon className="size-3.5" aria-hidden="true" />}>
                {label}
              </GlassChip>
            ))}
          </div>
        </div>
      </GlassCard>
    </section>
  )
}
