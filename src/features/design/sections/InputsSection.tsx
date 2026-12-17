import { Search, User } from 'lucide-react'
import { GlassButton } from '../../../components/ui/GlassButton'
import { GlassCard } from '../../../components/ui/GlassCard'
import { GlassInput } from '../../../components/ui/GlassInput'
import { SectionHeading } from '../SectionHeading'
import { t } from '../../../lib/i18n'

export function InputsSection() {
  return (
    <section>
      <SectionHeading index="04" title={t('design.inputsTitle')} body={t('design.inputsBody')} />

      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard padding="md" className="sm:p-7">
          <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
            <GlassInput
              label={t('design.fullName')}
              placeholder={t('design.fullNamePlaceholder')}
              icon={User}
              autoComplete="name"
            />

            <GlassInput
              label={t('design.amount')}
              placeholder={t('design.amountPlaceholder')}
              inputMode="numeric"
              hint={t('design.amountHint')}
              trailing={<span className="text-xs font-semibold">so&apos;m</span>}
            />

            <GlassInput
              label={t('design.email')}
              type="email"
              placeholder="aziz@hamyon.uz"
              defaultValue="aziz@hamyon"
              error={t('design.emailError')}
            />

            <div className="flex justify-end gap-2">
              <GlassButton variant="ghost">{t('common.cancel')}</GlassButton>
              <GlassButton variant="primary">{t('common.save')}</GlassButton>
            </div>
          </form>
        </GlassCard>

        <div className="flex flex-col gap-5">
          <GlassCard padding="md" className="sm:p-7">
            <GlassInput
              placeholder={t('design.searchPlaceholder')}
              icon={Search}
              containerClassName="[&>div]:h-14"
              trailing={
                <kbd className="rounded-[6px] border border-white/20 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-ink-faint">
                  /
                </kbd>
              }
            />
            <div className="mt-5 flex items-start gap-3">
              <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-aurora-mint" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-ink-muted">{t('design.focusBody')}</p>
            </div>
          </GlassCard>

          <GlassCard padding="md" className="flex flex-1 flex-col justify-center sm:p-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
              {t('design.focusTitle')}
            </p>
            <div className="mt-4 flex items-center gap-3 rounded-sm border border-[rgb(var(--ring)/0.55)] bg-white/[0.06] p-3 ring-2 ring-[rgb(var(--ring)/0.22)]">
              <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-lime-500 text-[11px] font-bold text-white">
                AK
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Aziz Karimov</p>
                <p className="text-[11px] text-ink-muted">aziz@hamyon.uz</p>
              </div>
            </div>
            <p className="mt-3 font-mono text-[10px] text-ink-faint">
              outline: 2px · rgb(var(--ring) / 0.9)
            </p>
          </GlassCard>
        </div>
      </div>
    </section>
  )
}
