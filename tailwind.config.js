/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-base)',
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          soft: 'rgb(var(--ink-soft) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted) / <alpha-value>)',
          faint: 'rgb(var(--ink-faint) / <alpha-value>)',
        },
        aurora: {
          sage: 'rgb(var(--c-sage) / <alpha-value>)',
          mint: 'rgb(var(--c-mint) / <alpha-value>)',
          moss: 'rgb(var(--c-moss) / <alpha-value>)',
          fern: 'rgb(var(--c-fern) / <alpha-value>)',
          honey: 'rgb(var(--c-honey) / <alpha-value>)',
        },
        accent: 'rgb(var(--c-accent) / <alpha-value>)',
        income: 'rgb(var(--c-income) / <alpha-value>)',
        expense: 'rgb(var(--c-expense) / <alpha-value>)',
        hairline: 'var(--hairline)',
      },
      fontFamily: {
        display: 'var(--font-display)',
        sans: 'var(--font-body)',
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        card: 'var(--radius-card)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
      },
      boxShadow: {
        'glass-1': 'var(--glass-shadow-1)',
        'glass-2': 'var(--glass-shadow-2)',
        'glass-3': 'var(--glass-shadow-3)',
        glow: 'var(--shadow-glow)',
        'glow-sage': 'var(--shadow-glow-sage)',
        'glow-mint': 'var(--shadow-glow-mint)',
      },
      backdropBlur: {
        glass: 'var(--blur-1)',
        'glass-2': 'var(--blur-2)',
        'glass-3': 'var(--blur-3)',
      },
      transitionTimingFunction: {
        liquid: 'var(--ease-liquid)',
        soft: 'var(--ease-out)',
      },
      maxWidth: {
        shell: 'var(--shell-max)',
      },
      spacing: {
        gutter: 'var(--space-gutter)',
        section: 'var(--space-section)',
      },
    },
  },
  plugins: [],
}
