import type { Card, Discount, Saved } from '../lib/wallet'

export type Account = {
  uid: string
  name: string
  email: string
  verified: boolean
  passwordProvider: boolean
}

export type Profile = { displayName: string; state: 'active' | 'deleting' }

export interface AccountService {
  observe: (change: (account: Account | null) => void, failure: (error: unknown) => void) => () => void
  google: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  reset: (email: string) => Promise<void>
  verify: () => Promise<void>
  refresh: () => Promise<void>
  logout: () => Promise<void>
  profile: (account: Account) => Promise<Profile>
  deleteAccount: (password: string) => Promise<void>
  watchCards: (uid: string, onData: (records: Saved<Card>[]) => void, onError: (error: unknown) => void) => () => void
  watchDiscounts: (uid: string, onData: (records: Saved<Discount>[]) => void, onError: (error: unknown) => void) => () => void
  saveCard: (uid: string, id: string, card: Card, create?: boolean) => Promise<void>
  saveDiscount: (uid: string, id: string, discount: Discount, create?: boolean) => Promise<void>
  remove: (uid: string, collection: 'cards' | 'discounts', id: string) => Promise<void>
}
