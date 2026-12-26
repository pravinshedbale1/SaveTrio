import type { Card, Discount, Saved } from '../lib/wallet'

export type Account = {
  uid: string
  name: string
  email: string
  verified: boolean
  passwordProvider: boolean
}

export type Profile = { displayName: string; state: 'active' | 'deleting' }

export type Settings = { names: string[]; open: boolean }

export interface AccountService {
  watchAdmin: (uid: string, change: (enabled: boolean) => void) => () => void
  watchRegistration: (change: (open: boolean) => void) => () => void
  loadSettings: () => Promise<Settings>
  saveSettings: (original: Settings, next: Settings) => Promise<void>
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
  watchCardNames: (onData: (names: string[]) => void) => () => void
  watchCards: (uid: string, onData: (records: Saved<Card>[]) => void, onError: (error: unknown) => void) => () => void
  watchDiscounts: (uid: string, onData: (records: Saved<Discount>[]) => void, onError: (error: unknown) => void) => () => void
  saveCard: (uid: string, id: string, card: Card, create?: boolean) => Promise<void>
  saveDiscount: (uid: string, id: string, discount: Discount, create?: boolean) => Promise<void>
  remove: (uid: string, collection: 'cards' | 'discounts', id: string) => Promise<void>
}
