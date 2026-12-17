import { useState } from 'react'
import { GlassCard } from '../../../components/ui/GlassCard'
import { GlassProgress } from '../../../components/ui/GlassProgress'
import { GlassSwitch } from '../../../components/ui/GlassSwitch'
import { ThemeToggle } from '../../../components/ui/ThemeToggle'
import { SectionHeading } from '../SectionHeading'
import { formatMoney } from '../../../lib/format'
import { t } from '../../../lib/i18n'
import { useSettingsStore } from '../../../store/settings'

const budgets = [
  { label: 'design.food', spent: 1_400_000, limit: 2_000_000 },
  { label: 'design.transport', spent: 680_000, limit: 1_000_000 },
  { label: 'design.housing', spent: 2_100_000, limit: 2_500_000 },
  { label: 'design.utilities', spent: 620_000, limit: 600_000 },
] as const

export function FeedbackSection() {
  const [notifications, setNotifications] = useState(true)
  const [demoMode, setDemoMode] = useState(true)
  const reduceTransparency = useSettingsStore((state) => state.reduceTransparency)
  const setReduceTransparency = useSettingsStore((state) => state.setReduceTransparency)

  return (
    <section>
      <SectionHeading
        index="06"
        title={t('design.feedbackTitle')}
        body={t('design.feedbackBody')}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard padding="md" className="sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-sm font-semibold text-ink">{t('design.budget')}</h3>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] text-ink-faint">
              auto tone · 80% / 100%
            </span>
          </div>

          <div className="mt-6 space-y-5">
            {budgets.map((budget) => {
              const percent = (budget.spent / budget.limit) * 100
              return (
                <div key={budget.label}>
                  <GlassProgress
                    value={budget.spent}
                    max={budget.limit}
                    label={t(budget.label)}
                  />
                  <div className="mt-1.5 flex justify-between gap-3 text-[10px] text-ink-faint">
                    <span className="tabular-nums">{formatMoney(budget.spent)}</span>
                    <span className="tabular-nums">{formatMoney(budget.limit)}</span>
                  </div>
                  <span className="sr-only">{Math.round(percent)}%</span>
                </div>
              )
            })}
          </div>
        </GlassCard>

        <GlassCard padding="md" className="flex flex-col sm:p-7">
          <h3 className="font-display text-sm font-semibold text-ink">
            {t('design.states')} · {t('design.controls')}
          </h3>

          <div className="mt-5 flex flex-1 flex-col justify-between gap-5">
            <GlassSwitch
              checked={notifications}
              onChange={setNotifications}
              label={t('design.notifications')}
              hint={t('design.notificationsHint')}
            />

            <div className="h-px bg-gradient-to-r from-white/10 via-white/5 to-transparent" />

            <GlassSwitch
              checked={reduceTransparency}
              onChange={setReduceTransparency}
              label={t('design.reduceTransparency')}
              hint={t('design.reduceTransparencyHint')}
            />

            <div className="h-px bg-gradient-to-r from-white/10 via-white/5 to-transparent" />

            <GlassSwitch
              checked={demoMode}
              onChange={setDemoMode}
              label={t('design.demoMode')}
              hint={t('design.demoModeHint')}
            />

            <div className="h-px bg-gradient-to-r from-white/10 via-white/5 to-transparent" />

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[13px] font-semibold text-ink">{t('design.theme')}</p>
                <p className="mt-0.5 text-xs text-ink-muted">{t('design.themeHint')}</p>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}
