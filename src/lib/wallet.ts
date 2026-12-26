export type Card = {
  bank: string
  name: string
  type: 'credit' | 'debit'
  maxLevel: 0 | 1 | 2 | 3
  paused: boolean
  version: number
}

export type Discount = {
  kind: 'company' | 'family'
  brand: string
  unit: 'percent' | 'rupees'
  value: number
  cap: number
  endsAt: string
  usesLeft: number
  audience: 'Only me' | 'Family' | 'Friends' | 'Not sure'
  store: string
  together: 'Yes' | 'No' | 'Not sure'
  stillEmployed: boolean
  checkedAt: string
  version: number
}

export type Saved<T> = T & { id: string }

export const visibility = ['Nobody', 'Level 1 (my friends)', 'Level 2 (friends of my friends)', 'Level 3 (one more step)']
export const sensitiveWarning = 'Please remove long numbers. Never enter card numbers, CVVs, expiry dates or OTPs.'
export const privacyWarning = 'Your name is not shown, but people may guess it is you.'

export function hasLongNumber(value: string) {
  return /\p{Nd}(?:[\s.,()/_-]*\p{Nd}){9}/u.test(value)
}

export function validateLabel(value: string) {
  if (hasLongNumber(value)) throw new Error(sensitiveWarning)
  if (!value.trim() || value.trim().length > 100) throw new Error('Enter a name between 1 and 100 characters.')
  return value.trim()
}

export function newCard(): Card {
  return { bank: '', name: '', type: 'credit', maxLevel: 0, paused: false, version: 1 }
}

export function today() {
  const date = new Date()
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function newDiscount(): Discount {
  return {
    kind: 'company', brand: '', unit: 'percent', value: 0, cap: 0,
    endsAt: '', usesLeft: 1, audience: 'Not sure', store: '', together: 'Not sure',
    stillEmployed: true, checkedAt: today(), version: 1,
  }
}

export function toPaise(value: string) {
  if (hasLongNumber(value)) throw new Error(sensitiveWarning)
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(value)) throw new Error('Enter a valid amount with up to two decimal places.')
  const [whole, fraction = ''] = value.split('.')
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export function discountStatus(discount: Discount, date = today()) {
  if (discount.kind === 'company' && !discount.stillEmployed) return 'Stopped'
  if (discount.endsAt < date) return 'Expired'
  if (discount.usesLeft === 0) return 'No uses left'
  // Clamp the six-month anniversary to the last day of the target month.
  const [year, month, day] = discount.checkedAt.split('-').map(Number)
  const next = new Date(year, month - 1 + 6, 1)
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
  const due = [next.getFullYear(), String(next.getMonth() + 1).padStart(2, '0'), String(Math.min(day, lastDay)).padStart(2, '0')].join('-')
  return discount.kind === 'company' && date >= due ? 'Please check your employment again' : 'Active'
}

export function approvedNames(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 500 || value.some(name =>
    typeof name !== 'string' || !name || name.trim() !== name || name.length > 100 ||
    /[\r\n]/.test(name) || hasLongNumber(name)
  ) || new Set(value.map(name => name.toLowerCase())).size !== value.length) {
    throw new Error('Check the approved card names. Use up to 500 unique product names, one per line.')
  }
  return value
}
