import { useId } from 'react'
import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useSettingsStore, type ThemeMode } from '../../store/settings'
import { t } from '../../lib/i18n'
import { cn } from '../../lib/cn'

const options: Array<{ mode: ThemeMode; label: string; icon: typeof Sun }> = [
  { mode: 'light', label: t('design.lightMode'), icon: Sun },
  { mode: 'dark', label: t('design.darkMode'), icon: Moon },
]

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSettingsStore((state) => state.theme)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const layoutId = `theme-blob-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <div
      role="group"
      aria-label={t('design.theme')}
      className={cn('glass-3 relative flex items-center rounded-full p-1', className)}
    >
      {options.map(({ mode, label, icon: Icon }) => {
        const active = theme === mode
        return (
          <button
            key={mode}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={() => setTheme(mode)}
            className={cn(
              'relative isolate grid size-8 place-items-center rounded-full transition-colors duration-300',
              active ? 'text-ink' : 'text-ink-faint hover:text-ink-soft',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-full border border-white/20 bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
              />
            )}
            <Icon className="size-4" aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
