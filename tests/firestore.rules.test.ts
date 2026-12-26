// @vitest-environment node
import { afterAll, beforeAll, describe, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore'
import { readFile } from 'node:fs/promises'
import { newCard, newDiscount } from '../src/lib/wallet'

let env: RulesTestEnvironment
const owner = 'owner-fictional'
const stranger = 'other-fictional'
const card = { ...newCard(), bank: 'Example Bank', name: 'Rewards' }
const discount = { ...newDiscount(), brand: 'Example Brand', store: 'Example Store', value: 1000, endsAt: '2027-12-31' }
const profile = () => ({ displayName: 'Fictional Person', state: 'active', createdAt: serverTimestamp() })

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-savetrio',
    firestore: { rules: await readFile('firestore.rules', 'utf8') },
  })
})
afterAll(async () => {
  if (!env) return
  try {
    await env.withSecurityRulesDisabled(async admin => {
      const db = admin.firestore()
      await deleteDoc(doc(db, 'configuration/cardNames'))
      await deleteDoc(doc(db, 'configuration/registration'))
    })
  } finally {
    await env.cleanup()
  }
})

describe('private wallet rules', () => {
  it('permits only the owner to create and read a valid profile', async () => {
    const db = env.authenticatedContext(owner).firestore()
    const other = env.authenticatedContext(stranger).firestore()
    const path = 'users/' + owner
    await assertFails(setDoc(doc(other, path), profile()))
    await assertFails(setDoc(doc(db, path), { ...profile(), password: 'fictional-only' }))
    await assertSucceeds(setDoc(doc(db, path), profile()))
    await assertSucceeds(getDoc(doc(db, path)))
    await assertFails(getDoc(doc(other, path)))
    await assertFails(getDocs(collection(db, 'users')))
    await assertFails(updateDoc(doc(db, path), { password: 'fictional-only' }))
    await assertFails(deleteDoc(doc(db, path)))
  })

  for (const [path, record] of [['cards', card], ['discounts', discount]] as const) {
    it(`allows owner CRUD and denies another user and signed-out users for ${path}`, async () => {
      const db = env.authenticatedContext(owner).firestore()
      const other = env.authenticatedContext(stranger).firestore()
      const anonymous = env.unauthenticatedContext().firestore()
      const pathName = `users/${owner}/${path}/test-record`
      const ownRef = doc(db, pathName)
      const otherRef = doc(other, pathName)
      const anonymousRef = doc(anonymous, pathName)
      await assertFails(setDoc(otherRef, record))
      await assertFails(setDoc(anonymousRef, record))
      await assertSucceeds(setDoc(ownRef, record))
      await assertSucceeds(getDoc(ownRef))
      await assertSucceeds(getDocs(collection(db, `users/${owner}/${path}`)))
      for (const [context, ref] of [[other, otherRef], [anonymous, anonymousRef]] as const) {
        await assertFails(getDoc(ref))
        await assertFails(getDocs(collection(context, `users/${owner}/${path}`)))
        await assertFails(updateDoc(ref, { version: 2 }))
        await assertFails(deleteDoc(ref))
      }
      await assertFails(updateDoc(ownRef, { version: 3 }))
      await assertFails(updateDoc(ownRef, { version: 2, cardNumber: '1234567890123456' }))
      await assertSucceeds(updateDoc(ownRef, { version: 2 }))
      await assertSucceeds(deleteDoc(ownRef))
    })
  }

  it('allows only approved card names and reserves catalog writes for the administrator', async () => {
    const db = env.authenticatedContext(owner).firestore()
    const catalog = 'configuration/cardNames'
    const ref = doc(db, 'users', owner, 'cards', 'choice')
    await assertFails(setDoc(ref, { ...card, name: 'Custom' }))
    await assertSucceeds(setDoc(ref, { ...card, maxLevel: 2 }))
    await assertFails(updateDoc(ref, { name: 'Custom', version: 2 }))
    await assertFails(setDoc(doc(db, catalog), { names: ['Custom'] }))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), catalog)))
    await env.withSecurityRulesDisabled(async admin => {
      await setDoc(doc(admin.firestore(), catalog), { names: ['Summit'] })
    })
    try {
      await assertSucceeds(getDoc(doc(db, catalog)))
      await assertFails(updateDoc(doc(db, catalog), { names: ['Custom'] }))
      await assertFails(deleteDoc(doc(db, catalog)))
      const other = env.authenticatedContext(stranger).firestore()
      await assertFails(getDoc(doc(other, catalog)))
      await assertFails(getDocs(collection(db, 'configuration')))
      await assertFails(updateDoc(doc(other, ref.path), { paused: true, version: 2 }))
      await assertFails(updateDoc(ref, { name: 'Custom', paused: true, version: 2 }))
      await assertFails(updateDoc(ref, { maxLevel: 3, version: 2 }))
      await assertSucceeds(updateDoc(ref, { maxLevel: 0, version: 2 }))
      await assertSucceeds(updateDoc(ref, { paused: true, version: 3 }))
      await assertFails(updateDoc(ref, { paused: false, version: 4 }))
      await assertSucceeds(updateDoc(ref, { name: 'Summit', version: 4 }))
      await assertSucceeds(deleteDoc(ref))
      await assertFails(setDoc(ref, card))
      await assertSucceeds(setDoc(ref, { ...card, name: 'Summit' }))
      await assertSucceeds(deleteDoc(ref))
    } finally {
      await env.withSecurityRulesDisabled(async admin => deleteDoc(doc(admin.firestore(), catalog)))
    }
  })

  it('rejects unsafe values, unexpected fields, future collections and invalid types', async () => {
    const db = env.authenticatedContext(owner).firestore()
    const ref = doc(db, 'users', owner, 'cards', 'bad')
    await assertFails(setDoc(ref, { ...card, name: '1234 5678 9012 3456' }))
    await assertFails(setDoc(ref, { ...card, bank: '1234567890123456' }))
    await assertFails(setDoc(ref, { ...card, name: '1234/5678/9012/3456' }))
    await assertFails(setDoc(ref, { ...card, name: '１２３４５６７８９０１２３４５６' }))
    await assertFails(setDoc(ref, { ...card, maxLevel: 4 }))
    await assertFails(setDoc(ref, { ...card, paused: 'no' }))
    await assertFails(setDoc(ref, { ...card, cvv: '123' }))
    const d = doc(db, 'users', owner, 'discounts', 'bad')
    await assertFails(setDoc(d, { ...discount, brand: '1234567890123456' }))
    await assertFails(setDoc(d, { ...discount, store: '1234-5678-9012-3456' }))
    await assertFails(setDoc(d, { ...discount, value: 10001 }))
    await assertFails(setDoc(d, { ...discount, cap: -1 }))
    await assertFails(setDoc(d, { ...discount, together: 'Maybe' }))
    await assertFails(setDoc(d, { ...discount, password: 'fictional-only' }))
    await assertFails(setDoc(doc(db, 'sources', 'future'), card))
    await assertFails(getDoc(doc(db, 'sources', 'future')))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users', owner)))
  })

  it('allows cleanup only after marking deleting and prevents profile recreation', async () => {
    const db = env.authenticatedContext(owner, { auth_time: Math.floor(Date.now() / 1000) }).firestore()
    const stale = env.authenticatedContext(owner, { auth_time: Math.floor(Date.now() / 1000) - 600 }).firestore()
    const other = env.authenticatedContext(stranger).firestore()
    const profileRef = doc(db, 'users', owner)
    const marker = doc(db, 'retiredAccounts', owner)
    await assertFails(setDoc(marker, { retired: true }))
    await assertFails(updateDoc(doc(stale, 'users', owner), { state: 'deleting' }))
    await assertFails(updateDoc(doc(other, 'users', owner), { state: 'deleting' }))
    await assertSucceeds(updateDoc(profileRef, { state: 'deleting' }))
    await assertFails(updateDoc(profileRef, { state: 'active' }))
    await assertFails(setDoc(doc(db, 'users', owner, 'cards', 'new'), card))
    await assertFails(setDoc(doc(db, 'users', owner, 'discounts', 'new'), discount))
    await assertFails(deleteDoc(profileRef))
    await assertFails(setDoc(marker, { retired: true }))
    const batch = writeBatch(db)
    batch.set(marker, { retired: true })
    batch.delete(profileRef)
    await assertSucceeds(batch.commit())
    await assertSucceeds(getDoc(marker))
    await assertFails(getDoc(doc(other, 'retiredAccounts', owner)))
    await assertFails(setDoc(doc(other, 'retiredAccounts', owner), { retired: true }))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'retiredAccounts', owner)))
    await assertFails(getDocs(collection(db, 'retiredAccounts')))
    await assertFails(deleteDoc(marker))
    await assertFails(setDoc(profileRef, profile()))
  })
})

it('limits settings to verified admins and enforces the registration pause', async () => {
  const uid = 'fictional-admin'
  const db = env.authenticatedContext(uid, { email_verified: true }).firestore()
  const ordinary = env.authenticatedContext(owner, { email_verified: true }).firestore()
  const unverified = env.authenticatedContext(uid).firestore()
  const other = env.authenticatedContext('new-fictional').firestore()
  const role = 'admins/' + uid
  const policy = 'configuration/registration'
  const names = 'configuration/cardNames'
  await assertSucceeds(setDoc(doc(db, 'users', uid), profile()))
  await assertFails(setDoc(doc(ordinary, 'admins', owner), { enabled: true }))
  await assertFails(getDoc(doc(ordinary, role)))
  await assertFails(setDoc(doc(ordinary, policy), { open: false }))
  await env.withSecurityRulesDisabled(async admin => {
    await setDoc(doc(admin.firestore(), role), { enabled: true })
  })
  await assertSucceeds(getDoc(doc(db, role)))
  await assertFails(deleteDoc(doc(db, role)))
  await assertFails(getDoc(doc(db, 'users', owner)))
  await assertFails(getDocs(collection(db, 'users', owner, 'cards')))
  await assertFails(setDoc(doc(unverified, policy), { open: false }))
  await assertFails(setDoc(doc(db, policy), { open: 'yes' }))
  await assertFails(setDoc(doc(db, names), { names: ['Gold', 'Gold'] }))
  await assertSucceeds(setDoc(doc(db, names), { names: ['Gold'] }))
  await assertFails(updateDoc(doc(ordinary, names), { names: ['Custom'] }))
  await assertFails(updateDoc(doc(unverified, names), { names: ['Custom'] }))
  await assertSucceeds(setDoc(doc(db, policy), { open: false }))
  await assertSucceeds(getDoc(doc(env.unauthenticatedContext().firestore(), policy)))
  await assertFails(setDoc(doc(other, 'users', 'new-fictional'), profile()))
  await assertSucceeds(getDoc(doc(ordinary, 'users', owner)))
  await assertSucceeds(updateDoc(doc(db, policy), { open: true }))
  await assertSucceeds(setDoc(doc(other, 'users', 'new-fictional'), profile()))
  await env.withSecurityRulesDisabled(async admin => {
    await updateDoc(doc(admin.firestore(), 'users', uid), { state: 'deleting' })
  })
  await assertFails(updateDoc(doc(db, names), { names: ['Custom'] }))
  await env.withSecurityRulesDisabled(async admin => {
    await updateDoc(doc(admin.firestore(), 'users', uid), { state: 'active' })
    await deleteDoc(doc(admin.firestore(), role))
  })
  await assertFails(updateDoc(doc(db, names), { names: ['Custom'] }))
  await assertFails(updateDoc(doc(db, policy), { open: false }))
})
