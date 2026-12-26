import { describe, expect, it } from 'vitest'
import { approvedNames, discountStatus, newCard, newDiscount, toPaise, validateLabel } from '../src/lib/wallet'
import { errorMessage } from '../src/lib/messages'

describe('wallet validation', () => {
  it('defaults to private cards and unconfirmed discounts', () => {
    expect(newCard()).toMatchObject({ maxLevel: 0, paused: false })
    expect(newDiscount()).toMatchObject({ audience: 'Not sure', together: 'Not sure' })
  })
  it('rejects long numbers in names and numeric fields', () => {
    for (const value of ['1234567890123456', '1234 5678 9012 3456', '1234-5678-9012-3456', '1234/5678/9012/3456', '１２３４５６７８９０１２３４５６']) {
      expect(() => validateLabel(value)).toThrow('Please remove long numbers')
      expect(() => toPaise(value)).toThrow('Please remove long numbers')
    }
    expect(validateLabel('Example Bank')).toBe('Example Bank')
  })
  it('stores decimal amounts exactly in whole paise and rejects invalid amounts', () => {
    expect(toPaise('19.99')).toBe(1999)
    expect(toPaise('0.01')).toBe(1)
    expect(() => toPaise('1.999')).toThrow()
    expect(() => toPaise('-1')).toThrow()
  })
  it('stops old, expired and exhausted discounts and reminds after six months', () => {
    const discount = { ...newDiscount(), checkedAt: '2026-08-31', endsAt: '2027-12-31' }
    expect(discountStatus(discount, '2027-02-27')).toBe('Active')
    expect(discountStatus(discount, '2027-02-28')).toBe('Please check your employment again')
    expect(discountStatus({ ...discount, stillEmployed: false }, '2027-02-28')).toBe('Stopped')
    expect(discountStatus({ ...discount, endsAt: '2026-09-01' }, '2027-02-28')).toBe('Expired')
    expect(discountStatus({ ...discount, usesLeft: 0 }, '2027-02-28')).toBe('No uses left')
  })
  it('does not reveal whether an email exists during login', () => {
    for (const code of ['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential']) {
      expect(errorMessage({ code })).toBe('Wrong email or password.')
    }
    expect(errorMessage({ code: 'auth/email-already-in-use' })).toContain('already used')
    expect(errorMessage({ code: 'auth/weak-password' })).toContain('stronger password')
    expect(errorMessage({ code: 'auth/network-request-failed' })).toContain('No internet')
  })
})

it('rejects malformed administrator lists before converting them to editable text', () => {
  expect(approvedNames(['Gold', 'Blue'])).toEqual(['Gold', 'Blue'])
  for (const value of [[null, { name: 'Gold' }], ['Gold\nBlue'], ['Gold', 'gold'], ['  '], 'Gold']) {
    expect(() => approvedNames(value)).toThrow(/card names/i)
  }
})
