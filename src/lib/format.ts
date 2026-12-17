import { useSettingsStore } from '../store/settings'

export type CurrencyCode = 'UZS' | 'USD'

function activeCurrency(explicit?: CurrencyCode): CurrencyCode {
  return explicit ?? useSettingsStore.getState().currency
}

function toDisplay(amountUzs: number, currency: CurrencyCode): number {
  if (currency !== 'USD') return amountUzs
  const rate = useSettingsStore.getState().usdRate || 12700
  return amountUzs / rate
}

const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
] as const

/**
 * Formats money the Uzbek way: "1 500 000 so'm".
 * UZS has no minor units; USD shows up to two decimals.
 */
export function formatMoney(amount: number, currency?: CurrencyCode): string {
  const active = activeCurrency(currency)
  const value = toDisplay(amount, active)
  const formatter = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: active === 'UZS' ? 0 : 2,
  })
  const grouped = formatter.format(Math.abs(value)).replace(/\u00A0|\u202F/g, ' ')
  const sign = value < 0 ? '−' : ''
  return active === 'UZS' ? `${sign}${grouped} so'm` : `${sign}$${grouped}`
}

/** Short number for tight spaces: 1 500 000 → "1,5 mln". */
export function formatCompact(amount: number): string {
  const active = activeCurrency()
  const value = toDisplay(amount, active)
  const prefix = active === 'USD' ? '$' : ''
  const abs = Math.abs(value)
  const sign = value < 0 ? '−' : ''
  if (abs >= 1_000_000_000) return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(1)} mlrd`
  if (abs >= 1_000_000) return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)} mln`
  if (abs >= 1_000) return `${sign}${prefix}${Math.round(abs / 1_000)} ming`
  return `${sign}${prefix}${Math.round(abs * 10) / 10}`
}

/** Uzbek date: "12-dekabr". */
export function formatUzDate(date: Date | string): string {
  const value = typeof date === 'string' ? new Date(date) : date
  return `${value.getDate()}-${UZ_MONTHS[value.getMonth()]}`
}
