import { discountStatus, type Discount } from './wallet'

export type Entry = {
  catalogId: string
  bank: string
  type: string
  variant: string
  code: string
  level: number
  maxLevel: number
  confirmed: number
}
export type Summary = { cards: Entry[], discounts: string[] }
export type Records = Map<string, Summary>

// Validate before sorting or relaying records from another client.
export function readSummary(value: unknown): Summary {
  const empty: Summary = { cards: [], discounts: [] }
  if (!value || typeof value !== 'object' || !('cards' in value) || !Array.isArray(value.cards)) return empty
  const cards = value.cards.filter((entry): entry is Entry => entry &&
    typeof entry.catalogId === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(entry.catalogId) &&
    typeof entry.bank === 'string' && typeof entry.variant === 'string' &&
    ['credit','debit'].includes(entry.type) && typeof entry.code === 'string' &&
    /^[a-f0-9]{32}$/.test(entry.code) && [1,2,3].includes(entry.level) &&
    [1,2,3].includes(entry.maxLevel) && entry.level <= entry.maxLevel &&
    Number.isSafeInteger(entry.confirmed) && entry.confirmed > 0)
  return { cards, discounts: [] }
}

export function nearest(entries: Entry[]) {
  const seen = new Set<string>()
  return entries.sort((a,b) => a.level - b.level || a.code.localeCompare(b.code)).filter(entry => {
    if (seen.has(entry.code)) return false
    seen.add(entry.code)
    return true
  })
}

export function prepare(own: Entry[], records: Records, destination: string, reach: boolean,
  discounts: Discount[] = [], family = false): Summary {
  const codes = new Set(own.map(card => card.code))
  const candidates = own.filter(card => card.maxLevel > 0)
  if (reach) {
    for (const [sender, record] of records) {
      if (sender === destination) continue
      for (const { catalogId, bank, type, variant, code, level, maxLevel, confirmed } of record.cards) {
        if (!codes.has(code) && level < maxLevel && level < 3)
          candidates.push({ catalogId, bank, type, variant, code, level: level + 1, maxLevel, confirmed })
      }
    }
  }
  const counts = new Map<string, number>()
  const cards = nearest(candidates).filter(card => {
    const key = JSON.stringify([card.bank, card.type, card.variant])
    const count = counts.get(key) ?? 0
    counts.set(key, count + 1)
    return count < 3
  })
  const labels = discounts.filter(item => discountStatus(item) === 'Active' &&
    (!family && item.audience === 'Friends' && item.kind === 'company' || family && item.audience === 'Family'))
    .map(item => item.kind).sort()
  return { cards, discounts: labels }
}

export function search(records: Records, own: Set<string>) {
  const routes = new Map<Entry, string>()
  for (const [friend, record] of records) {
    for (const card of record.cards) {
      if (!own.has(card.code)) routes.set(card, friend)
    }
  }
  return nearest([...routes.keys()]).map(card => ({ ...card, friend: routes.get(card)! }))
}
