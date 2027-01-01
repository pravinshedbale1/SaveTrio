// @vitest-environment node
import { expect, afterAll, beforeAll, describe, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, onSnapshot, deleteDoc, doc, getDoc, getDocs, query, where, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore'
import { readFile } from 'node:fs/promises'
import { newCard, newDiscount } from '../src/lib/wallet'

let env: RulesTestEnvironment
const owner = 'owner-fictional'
const stranger = 'other-fictional'
const card = { ...newCard(), catalogId: 'rewards', bank: 'Example Bank', name: 'Rewards' }
const discount = { ...newDiscount(), brand: 'Example Brand', store: 'Example Store', value: 1000, endsAt: '2027-12-31' }
const profile = () => ({ displayName: 'Fictional Person', state: 'active', createdAt: serverTimestamp() })

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-savetrio',
    firestore: { rules: await readFile('firestore.rules', 'utf8') },
  })
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'cardCatalog/rewards'), { bank: card.bank, name: card.name, type: card.type })
  })
})
afterAll(async () => env?.cleanup())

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

it('shows only confirmed labels to direct members and revokes them on edits or removal', async () => {
  const alice = env.authenticatedContext('alba').firestore()
  const bob = env.authenticatedContext('brin').firestore()
  const third = env.authenticatedContext('cato').firestore()
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    for (const id of ['alba', 'brin', 'cato']) await setDoc(doc(db, 'users', id), profile())
    await setDoc(doc(db, 'pairs/alba~brin'), {
      members: ['alba', 'brin'], state: 'connected', blockedBy: [false, false], generation: 1, token: 'fictional',
    })
  })
  const source = doc(alice, 'users/alba/cards/rewards')
  const label = doc(alice, 'users/alba/shared/rewards')
  const summary = { bank: card.bank, name: card.name, type: card.type }
  await setDoc(source, card)
  await assertFails(setDoc(label, summary))
  await updateDoc(source, { maxLevel: 1, version: 2 })
  await assertFails(setDoc(label, { ...summary, email: 'fiction@example.com' }))
  await assertFails(setDoc(doc(bob, label.path), summary))
  await assertSucceeds(setDoc(label, summary))
  await assertSucceeds(getDocs(collection(bob, 'users/alba/shared')))
  await assertFails(getDoc(doc(bob, source.path)))
  await assertFails(getDoc(doc(third, label.path)))
  await assertFails(deleteDoc(source))
  await assertFails(updateDoc(source, { maxLevel: 0, version: 3 }))
  const pause = writeBatch(alice)
  pause.delete(label)
  pause.update(source, { paused: true, version: 3 })
  await assertSucceeds(pause.commit())
  await assertFails(setDoc(label, summary))
  await updateDoc(source, { paused: false, version: 4 })
  await setDoc(label, summary)
  await updateDoc(doc(alice, 'pairs/alba~brin'), { state: 'removed', generation: 2, token: '', removedAt: serverTimestamp() })
  await assertFails(getDocs(collection(bob, 'users/alba/shared')))
})

describe('circle rules', () => {
  const a = 'circle-a'
  const b = 'circle-b'
  const c = 'circle-c'
  const pair = 'pairs/' + a + '~' + b
  const invite = (token: string) => 'invites/' + token
  const ready = (uid: string, other: string) => 'users/' + uid + '/ready/' + other
  const first = 'first-fictional-invite'
  const second = 'second-fictional-invite'
  const open = () => ({
    inviter: a, displayName: 'Fictional Person', photoURL: '', createdAt: serverTimestamp(),
    state: 'open',
  })
  const connection = { members: [a, b], state: 'connected', blockedBy: [false, false], generation: 1, token: first }
  const identity = { displayName: 'Fictional Person', photoURL: '', generation: 1 }
  function account(uid: string) {
    return env.authenticatedContext(uid).firestore()
  }
  function accept(uid: string, token: string, generation = 1) {
    const db = account(uid)
    const batch = writeBatch(db)
    batch.set(doc(db, invite(token)), { state: 'accepted' })
    batch.set(doc(db, pair), { ...connection, token, generation })
    batch.set(doc(db, ready(a,b)), { ...identity, generation })
    batch.set(doc(db, ready(b,a)), { ...identity, generation })
    return batch.commit()
  }

  it('requires consent, rejects expired links and consumes accepted and declined links once', async () => {
    const alice = account(a)
    const bob = account(b)
    for (const [db, uid] of [[alice, a], [bob, b], [account(c), c]] as const) {
      await assertSucceeds(setDoc(doc(db, 'users', uid), profile()))
    }
    const expired = 'old-fictional-invite'
    await env.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), invite(expired)), { ...open(), createdAt: new Date(Date.now() - 49 * 3600000) })
    })
    await assertFails(getDoc(doc(bob, invite(expired))))
    await assertFails(accept(b, expired))
    await assertFails(setDoc(doc(bob, invite(first)), open()))
    await assertSucceeds(setDoc(doc(alice, invite(first)), open()))
    await assertFails(getDocs(collection(bob, 'invites')))
    await assertSucceeds(getDocs(query(collection(alice, 'invites'), where('inviter', '==', a))))
    await assertFails(deleteDoc(doc(alice, invite(first))))
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), invite(first))))
    await assertSucceeds(getDoc(doc(bob, invite(first))))
    await assertFails(setDoc(doc(bob, pair), connection))
    await assertFails(updateDoc(doc(bob, invite(first)), { state: 'accepted', acceptedBy: b }))
    await assertFails(accept(a, first))
    await assertFails(accept(c, first))
    await assertSucceeds(setDoc(doc(alice, invite(second)), open()))
    await assertSucceeds(setDoc(doc(bob, invite(second)), { state: 'declined' }))
    await assertFails(accept(b, second))
    await assertFails(setDoc(doc(bob, invite(first)), { state: 'accepted' }))
    await assertSucceeds(accept(b, first))
    await assertFails(getDoc(doc(bob, invite(first))))
    await assertFails(getDocs(query(collection(bob, 'invites'), where('acceptedBy', '==', b))))
    await assertFails(accept(b, first))
    await assertFails(getDoc(doc(account(c), pair)))
    await assertSucceeds(getDocs(query(collection(alice, 'pairs'), where('members', 'array-contains', a))))
    await assertFails(getDocs(query(collection(account(c), 'pairs'), where('members', 'array-contains', a))))
    await assertFails(getDoc(doc(account(c), ready(a,b))))
    await assertFails(getDoc(doc(bob, 'users', a)))
    await assertSucceeds(getDoc(doc(alice, ready(a,b))))
    await assertSucceeds(getDoc(doc(bob, ready(b,a))))
    const entry = { catalogId: card.catalogId, bank: card.bank, type: card.type, variant: card.name, level: 3, maxLevel: 3, code: crypto.randomUUID().replaceAll('-',''), confirmed: 1 }
    const payload = { summary: { cards: [entry, {...entry, level: 2}], discounts: [] }, updatedAt: serverTimestamp() }
    await assertFails(updateDoc(doc(alice, ready(a,b)), payload))
    await assertFails(updateDoc(doc(account(c), ready(a,b)), payload))
    for (const field of ['name','email','photoURL','uid']) {
      await assertFails(updateDoc(doc(bob, ready(a,b)), {
        ...payload, summary: { cards: [entry,{...entry,[field]:'hidden'}], discounts: [] }
      }))
    }
    const anonymous = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(collection(alice,'users',a,'ready')))
    for (const client of [bob, account(c), anonymous]) {
      await assertFails(getDocs(collection(client,'users',a,'ready')))
      await assertFails(getDocs(collection(client,'users',a,'settings')))
      await assertFails(setDoc(doc(client,'users',a,'settings','sent'), {}))
    }
    await assertFails(updateDoc(doc(anonymous,ready(a,b)),payload))
    for (const change of [{bank:'Fictional Person'}, {variant:'fiction@example.com'}]) {
      await assertFails(updateDoc(doc(bob,ready(a,b)), {
        ...payload, summary: { cards: [{...entry,...change}], discounts: [] }
      }))
    }
    await assertFails(updateDoc(doc(bob,ready(a,b)), {
      ...payload, summary: { cards: [], discounts: ['fiction@example.com'] }
    }))
    await assertSucceeds(updateDoc(doc(bob, ready(a,b)), payload))
    expect((await getDoc(doc(alice, ready(a,b)))).data()?.summary).toEqual(payload.summary)
    await assertFails(updateDoc(doc(bob, ready(b,a)), { displayName: 'Fake' }))
  })

  it('keeps marks and reach-through choices private to each owner', async () => {
    const alice = account(a)
    const bob = account(b)
    const mark = 'users/' + a + '/marks/' + b
    const settings = 'users/' + a + '/settings/circle'
    await assertSucceeds(setDoc(doc(alice, mark), { mark: 'Family', generation: 1 }))
    await assertSucceeds(setDoc(doc(bob, 'users', b, 'marks', a), { mark: 'Friend', generation: 1 }))
    await assertFails(getDoc(doc(bob, mark)))
    await assertFails(updateDoc(doc(bob, mark), { mark: 'Friend' }))
    await assertFails(updateDoc(doc(alice, mark), { mark: 'Neighbour' }))
    await assertSucceeds(updateDoc(doc(alice, mark), { mark: 'Friend' }))
    await assertSucceeds(setDoc(doc(alice, settings), { reach: true }))
    await assertFails(updateDoc(doc(bob, settings), { reach: false }))
    await assertFails(getDoc(doc(bob, settings)))
    await assertSucceeds(updateDoc(doc(alice, settings), { reach: false }))
    await assertSucceeds(getDoc(doc(alice, settings)))
  })

  it('disconnects atomically, requires fresh consent and enforces each block independently', async () => {
    const alice = account(a)
    const bob = account(b)
    const unused = 'unused-fictional-invite'
    await assertSucceeds(setDoc(doc(alice, invite(unused)), open()))
    const removed = { state: 'removed', token: '', generation: 2, removedAt: serverTimestamp() }
    await assertFails(updateDoc(doc(alice, pair), removed))
    const batch = writeBatch(alice)
    const forged = writeBatch(alice)
    forged.update(doc(alice, pair), { ...removed, removedAt: new Date(0) })
    forged.delete(doc(alice, ready(a,b)))
    forged.delete(doc(alice, ready(b,a)))
    await assertFails(forged.commit())
    batch.update(doc(alice, pair), removed)
    batch.delete(doc(alice, ready(a,b)))
    batch.delete(doc(alice, ready(b,a)))
    await assertSucceeds(batch.commit())
    await assertFails(getDoc(doc(bob, invite(first))))
    await assertFails(getDocs(query(collection(bob, 'invites'), where('acceptedBy', '==', b))))
    await assertFails(setDoc(doc(bob, ready(b,a)), identity))
    await assertFails(setDoc(doc(bob, 'users', b, 'marks', a), { mark: 'Friend', generation: 2 }))
    await assertFails(setDoc(doc(bob, 'requests', 'new'), { recipient: a }))
    await assertFails(accept(b, first, 3))
    await assertFails(accept(b, unused, 3))
    await assertFails(updateDoc(doc(bob, pair), { generation: 3, blockedBy: [false,true], removedAt: new Date(0) }))
    const afterRemoval = 'after-removal-fictional'
    await assertSucceeds(setDoc(doc(alice, invite(afterRemoval)), open()))
    await assertSucceeds(accept(b, afterRemoval, 3))
    const removeAgain = writeBatch(alice)
    removeAgain.update(doc(alice, pair), { ...removed, generation: 4 })
    removeAgain.delete(doc(alice, ready(a,b)))
    removeAgain.delete(doc(alice, ready(b,a)))
    await assertSucceeds(removeAgain.commit())
    await assertSucceeds(updateDoc(doc(alice, pair), { blockedBy: [true,false], generation: 5 }))
    const fresh = 'fresh-fictional-invite'
    await assertSucceeds(setDoc(doc(alice, invite(fresh)), open()))
    await assertFails(getDoc(doc(bob, invite(fresh))))
    await assertFails(accept(b, fresh, 6))
    await assertFails(updateDoc(doc(bob, pair), { blockedBy: [false,false], generation: 6 }))
    await assertSucceeds(updateDoc(doc(alice, pair), { blockedBy: [false,false], generation: 6 }))
    await assertSucceeds(accept(b, fresh, 7))
    const block = writeBatch(bob)
    block.update(doc(bob, pair), { ...removed, generation: 8, blockedBy: [false, true] })
    block.delete(doc(bob, ready(a,b)))
    block.delete(doc(bob, ready(b,a)))
    await assertSucceeds(block.commit())
    await assertFails(getDoc(doc(bob, invite(fresh))))
    await assertFails(getDocs(query(collection(bob, 'invites'), where('acceptedBy', '==', b))))
    await assertSucceeds(updateDoc(doc(alice, pair), { generation: 9, blockedBy: [true, true] }))
    await assertFails(updateDoc(doc(alice, pair), { generation: 10, blockedBy: [false, false] }))
    await assertFails(deleteDoc(doc(alice, pair)))
    const deleting = env.authenticatedContext(a, { auth_time: Math.floor(Date.now() / 1000) }).firestore()
    await assertSucceeds(updateDoc(doc(deleting, 'users', a), { state: 'deleting' }))
    await assertFails(deleteDoc(doc(deleting, invite(first))))
    await assertFails(setDoc(doc(deleting, invite(first)), { state: 'retired' }))
    await assertSucceeds(setDoc(doc(deleting, invite(unused)), { state: 'retired' }))
    await assertFails(setDoc(doc(bob, invite(first)), { ...open(), inviter: b }))
    await assertSucceeds(deleteDoc(doc(deleting, 'users', a, 'settings', 'circle')))
    const cleanup = writeBatch(deleting)
    cleanup.delete(doc(deleting, pair))
    cleanup.delete(doc(deleting, ready(a,b)))
    cleanup.delete(doc(deleting, ready(b,a)))
    await assertSucceeds(cleanup.commit())
  })
})

it('limits catalog publishing to the appointed admin and keeps wallets private', async () => {
  const admin = env.authenticatedContext('catalogAdmin').firestore()
  const reader = env.authenticatedContext('catalogReader').firestore()
  const guest = env.unauthenticatedContext().firestore()
  const path = 'cardCatalog/example'
  const label = { bank: 'Sample Bank', name: 'Weekends', type: 'credit' }
  const role = 'catalogAdmins/catalogAdmin'
  await setDoc(doc(admin, 'users/catalogAdmin'), profile())
  await setDoc(doc(reader, 'users/catalogReader'), profile())
  await assertFails(setDoc(doc(admin, role), { enabled: true }))
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), role), { enabled: true })
  })
  await assertSucceeds(getDoc(doc(admin, role)))
  await assertFails(getDoc(doc(reader, role)))
  await assertFails(getDocs(collection(admin, 'catalogAdmins')))
  await assertFails(setDoc(doc(reader, 'catalogAdmins/catalogReader'), { enabled: true }))
  await assertFails(setDoc(doc(reader, path), label))
  await assertFails(setDoc(doc(guest, path), label))
  await assertFails(setDoc(doc(admin, path), { ...label, uid: 'catalogAdmin' }))
  await assertFails(setDoc(doc(admin, path), { ...label, type: 'other' }))
  await assertFails(setDoc(doc(admin, path), { ...label, name: '1234567890123456' }))
  await assertSucceeds(setDoc(doc(admin, path), label))
  await assertSucceeds(getDoc(doc(reader, path)))
  await assertSucceeds(getDocs(collection(reader, 'cardCatalog')))
  await assertFails(getDocs(collection(guest, 'cardCatalog')))
  await assertFails(updateDoc(doc(reader, path), { name: 'New' }))
  await assertFails(updateDoc(doc(guest, path), { name: 'New' }))
  await assertFails(updateDoc(doc(admin, path), { owner: 'catalogReader' }))
  await assertFails(updateDoc(doc(admin, path), { name: '1234567890123456' }))
  await assertSucceeds(updateDoc(doc(admin, path), { bank: 'Example Bank', name: 'New', type: 'debit' }))
  await assertFails(deleteDoc(doc(admin, path)))
  await assertFails(setDoc(doc(admin, 'users/catalogReader/cards/example'), card))
  await assertFails(getDocs(collection(admin, 'users/catalogReader/cards')))
})

it('requires a private catalog copy and keeps identity fixed on new and legacy cards', async () => {
  const db = env.authenticatedContext('cardPicker').firestore()
  await setDoc(doc(db, 'users/cardPicker'), profile())
  const ref = doc(db, 'users/cardPicker/cards/choice')
  const legacy = doc(db, 'users/cardPicker/cards/legacy')
  const legacyCard = { ...newCard(), bank: 'Old Bank', name: 'Old Rewards' }
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), legacy.path), legacyCard)
  })
  await assertFails(setDoc(ref, legacyCard))
  await assertFails(setDoc(ref, { ...card, catalogId: 'unknown' }))
  await assertFails(setDoc(ref, { ...card, catalogId: 'foo/bar/baz' }))
  await assertFails(setDoc(ref, { ...card, name: 'Custom' }))
  await assertFails(setDoc(ref, { ...card, bank: 'Other' }))
  await assertFails(setDoc(ref, { ...card, type: 'debit' }))
  await assertFails(setDoc(ref, { ...card, maxLevel: 1 }))
  await assertSucceeds(setDoc(ref, card))
  for (const change of [{ name: 'New' }, { type: 'debit' }, { bank: 'Other' }, { catalogId: 'example' }]) {
    await assertFails(updateDoc(ref, { ...change, version: 2 }))
  }
  await assertFails(setDoc(ref, { ...newCard(), bank: card.bank, name: card.name, version: 2 }))
  await assertFails(updateDoc(legacy, { catalogId: 'rewards', version: 2 }))
  await assertSucceeds(updateDoc(legacy, { paused: true, version: 2 }))
  await assertSucceeds(deleteDoc(legacy))
  await env.withSecurityRulesDisabled(async context => {
    await updateDoc(doc(context.firestore(), 'cardCatalog/rewards'), { name: 'Renamed' })
  })
  await assertFails(setDoc(doc(db, 'users/cardPicker/cards/stale'), card))
  await assertSucceeds(updateDoc(ref, { maxLevel: 1, version: 2 }))
  await assertSucceeds(deleteDoc(ref))
})

it('relays a real ready update across three emulator connections and clears it', async () => {
  const { maintain } = await import('../src/data/ready')
  const names = ['Pravin','Rahul','Amit','Zoya']
  const ids = names.map(name => 'chain-' + name)
  const clients = ids.map(id => env.authenticatedContext(id).firestore())
  const code = crypto.randomUUID().replaceAll('-','')
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    const batch = writeBatch(db)
    for (const [i,id] of ids.entries()) {
      batch.set(doc(db,'users',id),{ ...profile(),displayName:names[i] })
      batch.set(doc(db,'users',id,'settings','circle'),{ reach:true })
      if (!i) continue
      const members = [ids[i-1],id].sort()
      batch.set(doc(db,'pairs',members.join('~')),{ members,state:'connected',generation:1,blockedBy:[false,false] })
      for (const peer of [i,i-1]) {
        batch.set(doc(db,'users',ids[peer],'ready',ids[2*i-1-peer]),{ displayName:names[2*i-1-peer],photoURL:'',generation:1 })
      }
    }
    batch.set(doc(db,'cardCatalog','chain'),{ bank:card.bank,name:card.name,type:card.type })
    batch.set(doc(db,'users',ids[3],'cards',code),{ ...card,catalogId:'chain',maxLevel:3 })

    await batch.commit()
  })
  const received = new Map<string,unknown>()
  const stops = ids.map((id,i) => maintain(id, hits => received.set(id,hits), clients[i] as unknown as import('firebase/firestore').Firestore))
  try {
    // Start counting after all initial empty summaries and comparison records arrive.
    const changes: string[] = []
    const initialized = new Set<string>()
    for (const [i,id] of ids.entries()) {
      for (const path of ['settings','ready','shared']) {
        stops.push(onSnapshot(collection(clients[i],'users',id,path), snapshot => {
          if (snapshot.metadata.fromCache) return
          for (const change of snapshot.docChanges()) {
            const value = change.doc.data()
            if (change.doc.id === 'sent' || value.summary) initialized.add(change.doc.ref.path)
            changes.push(path)
          }
        }))
      }
    }
    await expect.poll(() => initialized.size,{timeout:6000}).toBe(10)
    changes.length = 0
    await setDoc(doc(clients[3],'users',ids[3],'shared',code),{ bank:card.bank,name:card.name,type:card.type })
    await expect.poll(() => received.get(ids[0]),{timeout:8000}).toEqual([expect.objectContaining({friend:'Rahul',level:3,code})])
    await expect.poll(() => changes.length).toBe(7)
    expect(changes.sort()).toEqual(['ready','ready','ready','settings','settings','settings','shared'])
    for (const i of [0,1]) {
      const record = await getDoc(doc(clients[i],'users',ids[i],'ready',ids[i+1]))
      const entries = record.data()!.summary.cards
      expect(entries).toEqual([{ code,catalogId:'chain',bank:card.bank,variant:card.name,type:card.type,level:3-i,maxLevel:3,confirmed:expect.any(Number) }])
    }
    const settings = await getDocs(collection(clients[1],'users',ids[1],'settings'))
    const sent = settings.docs.find(item => item.id === 'sent')!.data()
    for (const digest of Object.values(sent)) expect(digest).toMatch(/^[a-f0-9]{64}$/)
    await deleteDoc(doc(clients[3],'users',ids[3],'shared',code))
    await expect.poll(() => received.get(ids[0]),{timeout:8000}).toEqual([])
  } finally {
    stops.forEach(stop => stop())
  }
},20000)

it('loads 20 summaries with one recipient query and searches locally', async () => {
  const { search } = await import('../src/lib/ready')
  const buyer = 'twenty-buyer'
  await env.withSecurityRulesDisabled(async context => {
    const db = context.firestore()
    const batch = writeBatch(db)
    for (let i = 0; i < 20; i++) {
      batch.set(doc(db,'users',buyer,'ready','peer-' + i), {
        displayName:'Friend ' + i, photoURL:'', generation:1,
        summary:{ cards:[{ bank:'HDFC',type:'credit',variant:'Gold',code:crypto.randomUUID().replaceAll('-',''),
          level:i%3 + 1,maxLevel:3,confirmed:100 }],discounts:[] }
      })
    }
    await batch.commit()
  })
  const client = env.authenticatedContext(buyer).firestore()
  const records = await getDocs(collection(client,'users',buyer,'ready'))
  expect(records.size).toBe(20)
  const inbox = new Map(records.docs.map(row => [row.id,row.data().summary]))
  expect(search(inbox,new Set()).map(hit => hit.level)).toEqual([
    1,1,1,1,1,1,1,2,2,2,2,2,2,2,3,3,3,3,3,3
  ])
})
