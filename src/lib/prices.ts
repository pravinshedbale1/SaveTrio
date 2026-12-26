import { discountStatus, toPaise, validateLabel, type Card, type Discount } from './wallet'

export function newOffer() {
  return {
    bank: '',
    type: '',
    variant: '',
    unit: 'percent',
    value: '',
    cap: '',
    minimum: '',
    timing: '',
    extra: '0',
    end: '',
    together: 'Not sure',
    emi: false,
  }
}
export type Offer = ReturnType<typeof newOffer>
export type Store = { name: string; price: string; delivery: string; offers: Offer[] }
type Option = {
  store: string
  price: number
  delivery: number
  company?: Discount
  companySaving: number
  offer?: Offer
  own: boolean
  instant: number
  pay: number
  later: number
  ownerCashback: number
  final: number
}

function same(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

function savings(base: number, unit: string, value: number, cap: number) {
  // Basis points and bounded prices keep the product below MAX_SAFE_INTEGER.
  const amount = unit === 'percent' ? Math.round((base * value) / 10000) : value
  return Math.min(base, amount, cap || base)
}

function parseOffer(offer: Offer, date: string) {
  if (offer.emi) return
  validateLabel(offer.bank)
  if (offer.variant.trim()) validateLabel(offer.variant)
  const value = toPaise(offer.value)
  const cap = toPaise(offer.cap)
  const minimum = toPaise(offer.minimum)
  const extra = offer.timing === 'Instant' ? toPaise(offer.extra) : 0
  if (!value || (offer.unit === 'percent' && value > 10000)) throw Error('Check the discount value.')
  const end = new Date(offer.end)
  if (
    !Number.isFinite(end.getTime()) ||
    end.toISOString().slice(0, 10) !== offer.end ||
    !['credit', 'debit', 'both'].includes(offer.type) ||
    !['percent', 'rupees'].includes(offer.unit) ||
    !['Instant', 'Cashback later'].includes(offer.timing)
  )
    throw Error('Check the date, card type and discount timing.')
  if (offer.end < date) return
  return { offer, value, cap, minimum, extra }
}

function option(
  store: string,
  price: number,
  delivery: number,
  cards: Card[],
  company?: Discount,
  terms?: ReturnType<typeof parseOffer>,
): Option | undefined {
  const companySaving = company ? savings(price, company.unit, company.value, company.cap) : 0
  const remaining = price - companySaving
  let instant = 0
  let cashback = 0
  const offer = terms?.offer
  if (terms) {
    if (!remaining || remaining < terms.minimum) return
    const amount = savings(remaining, terms.offer.unit, terms.value, terms.cap)
    if (terms.offer.timing === 'Instant') instant = amount
    cashback = terms.offer.timing === 'Instant' ? terms.extra : amount
    if (cashback > remaining - instant) {
      if (company) return
      throw Error('Check cashback against the remaining price.')
    }
  }
  const own =
    !offer ||
    cards.some(
      (card) =>
        same(card.bank, offer.bank) &&
        (offer.type === 'both' || card.type === offer.type) &&
        (!offer.variant.trim() || same(card.name, offer.variant)),
    )
  const pay = remaining - instant + delivery
  const later = own ? cashback : 0
  return {
    store,
    price,
    delivery,
    company,
    companySaving,
    offer,
    own,
    instant,
    pay,
    later,
    ownerCashback: own ? 0 : cashback,
    final: pay - later,
  }
}

export function compare(brand: string, stores: Store[], cards: Card[], discounts: Discount[], date: string) {
  const options: Option[] = []
  let uncertain = false
  try {
    validateLabel(brand)
    for (const store of stores) {
      const name = validateLabel(store.name)
      const price = toPaise(store.price)
      const delivery = toPaise(store.delivery)
      if (!price) throw Error('Enter a positive price.')
      const companies = discounts.filter(
        (d) => same(d.brand, brand) && same(d.store, name) && discountStatus(d, date) === 'Active',
      )
      const offers = store.offers.map((o) => parseOffer(o, date)).filter((o) => o !== undefined)
      for (const company of [undefined, ...companies]) {
        const base = option(name, price, delivery, cards, company)
        if (base) options.push(base)
        for (const terms of offers) {
          if (company) {
            const choices = [company.together, terms.offer.together]
            if (choices.includes('No')) continue
            if (choices.includes('Not sure')) {
              if (price - base!.companySaving >= terms.minimum) uncertain = true
              continue
            }
          }
          const pair = option(name, price, delivery, cards, company, terms)
          if (!pair) continue
          options.push(pair)
        }
      }
    }
  } catch (error) {
    throw Error('Need more details. ' + (error as Error).message, { cause: error })
  }
  return { options: options.sort((a, b) => a.final - b.final), uncertain }
}
