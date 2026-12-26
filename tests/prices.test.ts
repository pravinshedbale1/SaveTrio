import { expect, it } from 'vitest'
import { compare, newOffer } from '../src/lib/prices'
import { newCard, newDiscount, toPaise } from '../src/lib/wallet'

const today = '2026-12-26'
const card = { ...newCard(), bank: 'River', name: 'Blue' }
const company: ReturnType<typeof newDiscount> = {
  ...newDiscount(),
  brand: 'Oak',
  store: 'Shop',
  value: 1000,
  cap: 500000,
  endsAt: today,
  checkedAt: today,
  together: 'Yes' as const,
}
const offer = {
  ...newOffer(),
  bank: 'River',
  timing: 'Instant',
  type: 'credit',
  value: '10',
  cap: '4000',
  minimum: '0',
  end: today,
  together: 'Yes',
}
const store = { name: 'Shop', price: '80000', delivery: '0', offers: [offer] }
function run(change = {}, discounts = [company], cards = [card], shop = store) {
  return compare('Oak', [{ ...shop, offers: [{ ...offer, ...change }] }], cards, discounts, today)
}
it('keeps instant savings separate from later cashback', () => {
  expect(run({ extra: '2000' }, []).options[0]).toMatchObject({ pay: 7600000, later: 200000, final: 7400000 })
})
it('applies company first, caps each and keeps all alternatives', () => {
  expect(run().options.map((x) => x.final)).toEqual([7100000, 7500000, 7600000, 8000000])
  expect(run({ cap: '0' }).options[0].pay).toBe(6750000)
  expect(run({ minimum: '75000' }).options[0].pay).toBe(7100000)
  expect(run({ minimum: '75001' }).options[0].pay).toBe(7500000)
})
it.each(['No', 'Not sure'])('requires two yes answers for %s', (together) => {
  for (const result of [run({ together }), run({}, [{ ...company, together: together as 'No' }])]) {
    expect(result.options.map((x) => x.pay)).toEqual([7500000, 7600000, 8000000])
    expect(result.uncertain).toBe(together === 'Not sure')
  }
})
it('includes today and exact minimum and cap', () => {
  expect(run({ minimum: '80000', cap: '8000' }, []).options[0].pay).toBe(7200000)
  for (const change of [{ minimum: '80001' }, { end: '2026-12-25' }, { emi: true }]) {
    expect(run(change, []).options).toHaveLength(1)
  }
})
it('requires complete terms and valid money', () => {
  for (const change of [{ bank: '' }, { minimum: '' }, { cap: '' }, { end: '' }, { value: '101' }]) {
    expect(() => run(change)).toThrow(/Need more details/)
  }
  for (const amount of ['-1', '1.234', '1e3', '']) expect(() => toPaise(amount)).toThrow()
})
it('checks type and variant and excludes helper cashback', () => {
  for (const change of [{ type: 'debit' }, { variant: 'Red' }]) {
    expect(run(change).options[0].own).toBe(false)
    expect(run({ ...change, timing: 'Cashback later' }, []).options[0].final).toBe(8000000)
  }
  expect(run({ type: 'both', variant: 'blue' }).options[0].own).toBe(true)
})
it('adds delivery once and retains ties', () => {
  const shop = { ...store, delivery: '100', offers: [] }
  expect(
    compare('Oak', [shop, { ...shop, name: 'Other' }], [], [], today).options.map((x) => x.final),
  ).toEqual([8010000, 8010000])
  expect(
    run({ timing: 'Cashback later', unit: 'rupees', value: '2000' }, [], [card], shop).options[0],
  ).toMatchObject({ pay: 8010000, final: 7810000 })
})
it('rounds half a paisa up and filters inactive discounts', () => {
  expect(run({ cap: '0' }, [], [card], { ...store, price: '1.05' }).options[0].pay).toBe(94)
  expect(
    run({}, [
      { ...company, usesLeft: 0 },
      { ...company, stillEmployed: false },
      { ...company, store: 'Other' },
      { ...company, brand: 'Other' },
    ]).options,
  ).toHaveLength(2)
})
it('skips forbidden pairs before checking cashback and respects a definite no', () => {
  const fixed = { ...company, unit: 'rupees' as const, value: 500000, together: 'No' as const }
  const result = run(
    { unit: 'rupees', value: '4000', extra: '2000', together: 'Not sure' },
    [fixed],
    [card],
    { ...store, price: '10000' },
  )
  expect(result.uncertain).toBe(false)
  expect(result.options.map((item) => item.final)).toEqual([400000, 500000, 1000000])
  expect(run({ together: 'No' }, [{ ...company, together: 'Not sure' }]).uncertain).toBe(false)
})
it('rejects invalid dates and unsupported terms', () => {
  for (const change of [{ end: '2099-02-31' }, { type: 'other' }, { unit: 'unknown' }, { timing: 'unknown' }])
    expect(() => run(change)).toThrow()
})
it('keeps single offers and other stores when only the pair exceeds the price', () => {
  const fixed = { ...company, unit: 'rupees' as const, value: 500000 }
  const instant = { ...offer, unit: 'rupees', value: '4000', extra: '2000' }
  const shop = { ...store, price: '10000', offers: [instant] }
  const other = { ...store, name: 'Other', price: '6000', offers: [] }
  const result = compare('Oak', [shop, other], [card], [fixed], today)
  expect(result.options.map(item => [item.store, item.final])).toEqual([
    [shop.name, 400000],
    [shop.name, 500000],
    [other.name, 600000],
    [shop.name, 1000000],
  ])
  expect(() => compare('Oak', [{ ...shop, price: '5000' }], [card], [], today)).toThrow(/cashback/)
})

it('takes ₹4,000 off a ₹70,000 phone immediately on an eligible credit card', () => {
  const instant = { ...offer, unit: 'rupees', value: '4000', cap: '0' }
  const phone = { ...store, price: '70000', delivery: '0' }
  expect(run(instant, [], [card], phone).options[0]).toMatchObject({
    pay: 6600000,
    later: 0,
    final: 6600000,
  })
})
