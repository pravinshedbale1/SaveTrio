import {
  createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, GoogleAuthProvider,
  linkWithCredential, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup,
  reload, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword,
  signInWithPopup, signOut, updateProfile, type AuthCredential, type User,
} from 'firebase/auth'
import {
  collection, doc, getDocFromServer, getDocsFromServer, limit, onSnapshot, query, runTransaction,
  serverTimestamp, writeBatch, type DocumentData,
} from 'firebase/firestore'
import { getFirebase } from './firebase'
import type { Account, AccountService, Profile } from './contracts'
import { approvedNames, validateLabel, type Card, type Discount, type Saved } from '../lib/wallet'

const starterNames = ['Basic', 'Blue', 'Classic', 'Gold', 'Millennia', 'Platinum', 'Rewards']
const registrationPaused = { code: 'app/registration-paused' }

let registering: Promise<void> | undefined
let pendingGoogle: { email: string; credential: AuthCredential } | undefined
const pendingProfiles = new Map<string, Promise<Profile>>()
const listeners = new Set<(account: Account | null) => void>()

function accountOf(user: User | null): Account | null {
  if (!user) return null
  return {
    uid: user.uid, name: user.displayName || 'Savetrio user', email: user.email || '',
    verified: user.emailVerified, passwordProvider: user.providerData.some(p => p.providerId === 'password'),
  }
}

function userNow() {
  const user = getFirebase().auth.currentUser
  if (!user) throw new Error('Please log in again.')
  return user
}

function notify() {
  for (const listener of listeners) listener(accountOf(getFirebase().auth.currentUser))
}

async function ensureProfile(account: Account): Promise<Profile> {
  const { db } = getFirebase()
  const ref = doc(db, 'users', account.uid)
  return runTransaction(db, async transaction => {
    const snapshot = await transaction.get(ref)
    const retired = await transaction.get(doc(db, 'retiredAccounts', account.uid))
    if (retired.exists()) return { displayName: account.name, state: 'deleting' }
    if (snapshot.exists()) return snapshot.data() as Profile
    const policy = await transaction.get(doc(db, 'configuration', 'registration'))
    if (policy.exists() && policy.get('open') !== true) throw registrationPaused
    // Google display names are external input. Do not save unsafe names.
    let displayName = 'Savetrio user'
    try { displayName = validateLabel(account.name) } catch { /* Use a safe default. */ }
    const profile: Profile = { displayName, state: 'active' }
    transaction.set(ref, { ...profile, createdAt: serverTimestamp() })
    return profile
  })
}

function loadProfile(account: Account) {
  const existing = pendingProfiles.get(account.uid)
  if (existing) return existing
  const pending = ensureProfile(account).finally(() => pendingProfiles.delete(account.uid))
  pendingProfiles.set(account.uid, pending)
  return pending
}

function watch<T>(uid: string, path: 'cards' | 'discounts', onData: (records: Saved<T>[]) => void, onError: (error: unknown) => void) {
  const timeout = setTimeout(() => onError(new Error('Cannot reach your wallet. Check your internet connection and try again.')), 8000)
  const unsubscribe = onSnapshot(collection(getFirebase().db, 'users', uid, path), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache) {
      if (!navigator.onLine) onError(new Error('No internet connection. Please try again.'))
      return
    }
    clearTimeout(timeout)
    onData(snapshot.docs.map(item => ({ ...item.data() as T, id: item.id })))
  }, error => { clearTimeout(timeout); onError(error) })
  return () => { clearTimeout(timeout); unsubscribe() }
}

async function save(uid: string, path: 'cards' | 'discounts', id: string, value: DocumentData, create: boolean) {
  const { db } = getFirebase()
  const ref = doc(db, 'users', uid, path, id)
  await runTransaction(db, async transaction => {
    const previous = await transaction.get(ref)
    if (previous.exists()) {
      const { version, ...stored } = previous.data()
      const { version: expectedVersion, ...incoming } = value
      // A repeated network attempt with the same fields is already saved.
      if (Object.keys(stored).length === Object.keys(incoming).length
        && Object.keys(incoming).every(key => stored[key] === incoming[key])) return
      if (create || expectedVersion !== version) throw new Error('This entry changed. Close the form and try again.')
      transaction.set(ref, { ...value, version: version + 1 })
    } else {
      if (!create) throw new Error('This entry was deleted. Close the form and try again.')
      transaction.set(ref, { ...value, version: 1 })
    }
  })
}

export const accountService: AccountService = {
  observe(change, failure) {
    try {
      const { auth } = getFirebase()
      listeners.add(change)
      const off = onAuthStateChanged(auth, async user => {
        if (registering) await registering.catch(() => undefined)
        if (listeners.has(change) && auth.currentUser?.uid === user?.uid) change(accountOf(auth.currentUser))
      }, failure)
      return () => { off(); listeners.delete(change) }
    } catch (error) {
      failure(error)
      return () => undefined
    }
  },
  async google() {
    pendingGoogle = undefined
    try { await signInWithPopup(getFirebase().auth, new GoogleAuthProvider()) }
    catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'auth/account-exists-with-different-credential') {
        const credential = GoogleAuthProvider.credentialFromError(error as Parameters<typeof GoogleAuthProvider.credentialFromError>[0])
        const email = (error as { customData?: { email?: string } }).customData?.email
        if (credential && email) {
          pendingGoogle = { email: email.toLowerCase(), credential }
          throw new Error('Log in with the same email and password to connect your Google account.', { cause: error })
        }
      }
      throw error
    }
  },
  async login(email, password) {
    const result = await signInWithEmailAndPassword(getFirebase().auth, email, password)
    const pending = pendingGoogle
    pendingGoogle = undefined
    if (pending && result.user.email?.toLowerCase() === pending.email) {
      await linkWithCredential(result.user, pending.credential)
      notify()
    }
  },
  async register(name, email, password) {
    pendingGoogle = undefined
    const displayName = validateLabel(name)
    registering = (async () => {
      const policy = await getDocFromServer(doc(getFirebase().db, 'configuration', 'registration'))
      if (policy.exists() && policy.get('open') !== true) throw registrationPaused
      const { user } = await createUserWithEmailAndPassword(getFirebase().auth, email, password)
      await updateProfile(user, { displayName })
      // If sending fails, the account remains usable and the profile offers resend.
      await sendEmailVerification(user).catch(() => undefined)
    })()
    try { await registering } finally { registering = undefined; notify() }
  },
  async reset(email) {
    try { await sendPasswordResetEmail(getFirebase().auth, email) }
    catch (error) {
      if (!(error && typeof error === 'object' && 'code' in error && error.code === 'auth/user-not-found')) throw error
    }
  },
  async verify() { await sendEmailVerification(userNow()) },
  async refresh() { await reload(userNow()); notify() },
  async logout() { pendingGoogle = undefined; await signOut(getFirebase().auth) },
  profile: loadProfile,
  async deleteAccount(password) {
    const { db } = getFirebase()
    const user = userNow()
    if (user.providerData.some(p => p.providerId === 'password')) {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email!, password))
    } else {
      await reauthenticateWithPopup(user, new GoogleAuthProvider())
    }
    await user.getIdToken(true)
    const profileRef = doc(db, 'users', user.uid)
    await runTransaction(db, async transaction => {
      const profile = await transaction.get(profileRef)
      if (profile.exists() && profile.data().state === 'active') transaction.update(profileRef, { state: 'deleting' })
    })
    // Marking deleting prevents other signed-in sessions from adding new entries.
    for (const path of ['cards', 'discounts']) {
      const records = collection(db, 'users', user.uid, path)
      while (true) {
        const page = await getDocsFromServer(query(records, limit(200)))
        if (page.empty) break
        const batch = writeBatch(db)
        page.docs.forEach(item => batch.delete(item.ref))
        await batch.commit()
      }
    }
    await runTransaction(db, async transaction => {
      const profile = await transaction.get(profileRef)
      if (profile.exists()) {
        transaction.set(doc(db, 'retiredAccounts', user.uid), { retired: true })
        transaction.delete(profileRef)
      }
    })
    await deleteUser(user)
  },
  watchAdmin: (uid, change) => onSnapshot(doc(getFirebase().db, 'admins', uid),
    { includeMetadataChanges: true }, snapshot => {
      change(!snapshot.metadata.fromCache && snapshot.get('enabled') === true)
    }, () => change(false)),
  watchRegistration: change => onSnapshot(doc(getFirebase().db, 'configuration', 'registration'),
    { includeMetadataChanges: true }, snapshot => {
      if (!snapshot.metadata.fromCache) change(!snapshot.exists() || snapshot.get('open') === true)
    }, () => change(false)),
  async loadSettings() {
    const { db } = getFirebase()
    const [catalog, policy] = await Promise.all([
      getDocFromServer(doc(db, 'configuration', 'cardNames')),
      getDocFromServer(doc(db, 'configuration', 'registration')),
    ])
    return { names: catalog.exists() ? approvedNames(catalog.get('names')) : starterNames,
      open: !policy.exists() || policy.get('open') === true }
  },
  async saveSettings(original, next) {
    const { db } = getFirebase()
    const catalog = doc(db, 'configuration', 'cardNames')
    const policy = doc(db, 'configuration', 'registration')
    await runTransaction(db, async transaction => {
      const current = await transaction.get(catalog)
      const registration = await transaction.get(policy)
      const names = current.exists() ? current.get('names') : starterNames
      const open = !registration.exists() || registration.get('open') === true
      if (JSON.stringify(names) !== JSON.stringify(original.names) || open !== original.open) {
        throw { code: 'app/settings-changed' }
      }
      if (JSON.stringify(names) !== JSON.stringify(next.names)) transaction.set(catalog, { names: next.names })
      if (open !== next.open) transaction.set(policy, { open: next.open })
    })
  },
  watchCardNames: onData => onSnapshot(doc(getFirebase().db, 'configuration', 'cardNames'),
    { includeMetadataChanges: true }, snapshot => {
      if (snapshot.metadata.fromCache) return
      const names = snapshot.exists() ? snapshot.get('names') : starterNames
      try { onData(approvedNames(names)) }
      catch { onData([]) }
    }, () => onData([])),
  watchCards: (uid, onData, onError) => watch<Card>(uid, 'cards', onData, onError),
  watchDiscounts: (uid, onData, onError) => watch<Discount>(uid, 'discounts', onData, onError),
  async saveCard(uid, id, card, create = false) { return save(uid, 'cards', id, { ...card, bank: validateLabel(card.bank), name: validateLabel(card.name) }, create) },
  async saveDiscount(uid, id, discount, create = false) { return save(uid, 'discounts', id, { ...discount, brand: validateLabel(discount.brand), store: validateLabel(discount.store) }, create) },
  async remove(uid, path, id) {
    const { db } = getFirebase()
    const ref = doc(db, 'users', uid, path, id)
    await runTransaction(db, async transaction => {
      if ((await transaction.get(ref)).exists()) transaction.delete(ref)
    })
  },
}
