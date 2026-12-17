import { useState } from 'react'
import { Layers3, Sparkles } from 'lucide-react'
import { GlassButton } from '../../../components/ui/GlassButton'
import { GlassCard } from '../../../components/ui/GlassCard'
import { GlassChip } from '../../../components/ui/GlassChip'
import { GlassInput } from '../../../components/ui/GlassInput'
import { GlassModal } from '../../../components/ui/GlassModal'
import { SectionHeading } from '../SectionHeading'
import { cn } from '../../../lib/cn'
import { t } from '../../../lib/i18n'

const categories = [
  { id: 'food', label: 'design.food' },
  { id: 'transport', label: 'design.transport' },
  { id: 'housing', label: 'design.housing' },
] as const

export function OverlaySection() {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [category, setCategory] = useState<string>('food')

  function handleSave() {
    setOpen(false)
    setSaved(true)
  }

  return (
    <section>
      <SectionHeading index="07" title={t('design.overlayTitle')} body={t('design.overlayBody')} />

      <GlassCard padding="md" className="relative overflow-hidden sm:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full opacity-50 blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.6), transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-lg">
            <div className="flex flex-wrap items-center gap-2">
              <GlassChip tone="cyan" icon={<Layers3 className="size-3.5" aria-hidden="true" />}>
                glass-1
              </GlassChip>
              <GlassChip tone="violet" icon={<Sparkles className="size-3.5" aria-hidden="true" />}>
                spring 380/34
              </GlassChip>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {t('design.modalBody')}
            </p>
            {saved && (
              <GlassChip tone="emerald" dot className="mt-3">
                {t('design.modalSuccess')}
              </GlassChip>
            )}
          </div>

          <GlassButton variant="primary" size="lg" onClick={() => setOpen(true)}>
            {t('design.openModal')}
          </GlassButton>
        </div>
      </GlassCard>

      <GlassModal
        open={open}
        onClose={() => setOpen(false)}
        title={t('design.modalTitle')}
        description={t('design.modalBody')}
        footer={
          <>
            <GlassButton variant="ghost" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </GlassButton>
            <GlassButton variant="primary" onClick={handleSave}>
              {t('common.save')}
            </GlassButton>
          </>
        }
      >
        <div className="space-y-5">
          <GlassInput
            label={t('design.modalAmount')}
            placeholder="240 000"
            inputMode="numeric"
            autoFocus
            trailing={<span className="text-xs font-semibold">so&apos;m</span>}
          />

          <div>
            <p className="mb-2 text-[13px] font-semibold text-ink-soft">{t('design.category')}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('design.category')}>
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200',
                    category === item.id
                      ? 'border-white/25 bg-white/[0.16] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                      : 'border-white/10 bg-white/[0.04] text-ink-muted hover:bg-white/[0.08] hover:text-ink-soft',
                  )}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>

          <GlassInput
            label={t('design.modalNote')}
            placeholder={t('design.modalNotePlaceholder')}
          />
        </div>
      </GlassModal>
    </section>
  )
}
