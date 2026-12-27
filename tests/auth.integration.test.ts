// @vitest-environment node
import { seedCatalog } from './catalogFixture'
import { afterAll, describe, expect, it } from 'vitest'
import { applyActionCode, confirmPasswordReset, GoogleAuthProvider, signInWithCredential } from 'firebase/auth'
import { collection, doc, getDocFromServer, getDocsFromServer, terminate, updateDoc, writeBatch } from 'firebase/firestore'
import { deleteApp } from 'firebase/app'
import { getFirebase } from '../src/data/firebase'
import { accountService as service } from '../src/data/account'
import { errorMessage } from '../src/lib/messages'
import { newCard, newDiscount } from '../src/lib/wallet'

const { auth, db, app } = getFirebase()
const password = 'FictionalTest1234567890!'
const resetPassword = 'FictionalReset9876543210!'
const email = 'auth-test@example.com'
const account = () => {
  const user = auth.currentUser!
  return { uid: user.uid, name: user.displayName!, email: user.email!, verified: user.emailVerified, passwordProvider: true }
}

afterAll(async () => {
  await service.logout()
  await terminate(db)
  await deleteApp(app)
})

describe('auth and private wallet with real emulator SDK calls', () => {
  it('registers, sends verification, logs out, logs in, keeps cards and discounts and deletes data', async () => {
    await seedCatalog()
    await service.register('Fictional Test', email, password)
    const user = account()
    expect(user.name).toBe('Fictional Test')
    expect(user.verified).toBe(false)
    expect(await service.profile(user)).toEqual({ displayName: 'Fictional Test', state: 'active' })
    const profile = await getDocFromServer(doc(db, 'users', user.uid))
    expect(Object.keys(profile.data()!).sort()).toEqual(['createdAt', 'displayName', 'state'])
    expect(JSON.stringify(profile.data())).not.toContain(password)
    await service.saveCard(user.uid, 'card1', { ...newCard(), catalogId: 'rewards', bank: 'Example Bank', name: 'Rewards' }, true)
    await service.saveCard(user.uid, 'card2', { ...newCard(), catalogId: 'basic', bank: 'Example Bank', name: 'Basic', type: 'debit' }, true)
    await service.saveDiscount(user.uid, 'discount1', { ...newDiscount(), brand: 'Example Brand', store: 'Example Store', value: 1000, endsAt: '2027-12-31' }, true)
    await expect(service.saveCard(user.uid, 'unsafe', { ...newCard(), bank: 'Example Bank', name: '1234567890123456' }, true)).rejects.toThrow('long numbers')
    await service.logout()
    expect(auth.currentUser).toBeNull()
    await expect(service.register('Duplicate', email, password)).rejects.toSatisfy(error => errorMessage(error).includes('already used'))
    await expect(service.login(email, 'wrong-test-password')).rejects.toSatisfy(error => errorMessage(error) === 'Wrong email or password.')
    await service.login(email, password)
    expect(account().uid).toBe(user.uid)
    const cards = await getDocsFromServer(collection(db, 'users', user.uid, 'cards'))
    expect(cards.size).toBe(2)
    expect(cards.docs[0].data().maxLevel).toBe(0)
    const original = { ...newCard(), catalogId: 'rewards', bank: 'Example Bank', name: 'Rewards' }
    await service.saveCard(user.uid, 'card1', { ...original, paused: true })
    await expect(service.saveCard(user.uid, 'card1', { ...original, maxLevel: 3 })).rejects.toThrow('changed')
    await service.remove(user.uid, 'cards', 'card2')
    await expect(service.saveCard(user.uid, 'card2', { ...original, name: 'Basic' })).rejects.toThrow('deleted')
    await service.saveCard(user.uid, 'card2-new', { ...original, catalogId: 'basic', name: 'Basic', type: 'debit' }, true)
    const d = await getDocFromServer(doc(db, 'users', user.uid, 'discounts', 'discount1'))
    expect(d.data()).toMatchObject({ audience: 'Not sure', together: 'Not sure' })
    // Emulator captures verification and reset links instead of sending real email.
    const response = await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-savetrio/oobCodes')
    const codes = (await response.json()).oobCodes as { email: string; requestType: string; oobCode: string }[]
    const verification = codes.find(item => item.email === email && item.requestType === 'VERIFY_EMAIL')
    expect(verification).toBeDefined()
    await applyActionCode(auth, verification!.oobCode)
    await service.refresh()
    expect(account().verified).toBe(true)
    await service.reset(email)
    await service.reset('absent@example.com')
    await service.logout()
    const resetResponse = await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-savetrio/oobCodes')
    const resetCodes = (await resetResponse.json()).oobCodes as typeof codes
    const reset = resetCodes.find(item => item.email === email && item.requestType === 'PASSWORD_RESET')
    expect(reset).toBeDefined()
    await confirmPasswordReset(auth, reset!.oobCode, resetPassword)
    await expect(service.login(email, password)).rejects.toSatisfy(error => errorMessage(error) === 'Wrong email or password.')
    await service.login(email, resetPassword)
    expect(account().uid).toBe(user.uid)
    expect(JSON.stringify((await getDocFromServer(doc(db, 'users', user.uid))).data())).not.toContain(resetPassword)

    // A verified email reused with Google must preserve the Firebase UID and wallet.
    const credential = GoogleAuthProvider.credential(JSON.stringify({ sub: 'fictional-google-linked', email, email_verified: true, name: 'Fictional Test' }))
    const google = await signInWithCredential(auth, credential)
    expect(google.user.uid).toBe(user.uid)
    expect((await getDocsFromServer(collection(db, 'users', user.uid, 'cards'))).size).toBe(2)
    await service.logout()
    await service.login(email, resetPassword)
    // Exercise a second cleanup page under the Firestore batch lookup limit.
    await Promise.all(Array.from({ length: 21 }, (_, index) =>
      service.saveCard(user.uid, "extra-" + index, { ...newCard(), catalogId: 'basic', bank: 'Example Bank', name: 'Basic', type: 'debit' }, true)))
    await service.deleteAccount(resetPassword)
    expect(auth.currentUser).toBeNull()
    await expect(service.login(email, resetPassword)).rejects.toThrow()
    // Emulator REST with no credentials is governed by Firestore rules as well.
    const path = `http://127.0.0.1:8080/v1/projects/demo-savetrio/databases/(default)/documents/users/${user.uid}`
    expect(await fetch(path).then(r => r.status)).toBe(403)
    // The emulator-only admin credential verifies physical removal after Auth deletion.
    const admin = { headers: { Authorization: 'Bearer owner' } }
    expect(await fetch(path, admin).then(r => r.status)).toBe(404)
    for (const subcollection of ['cards', 'discounts']) {
      const result = await fetch(path + '/' + subcollection, admin).then(r => r.json())
      expect(result.documents ?? []).toHaveLength(0)
    }
  }, 30_000)

  it('retries Auth deletion when the profile was already retired', async () => {
    const email = 'retired-retry@example.com'
    await service.register('Retry Example', email, password)
    await service.profile(account())
    const uid = account().uid
    const profile = doc(db, 'users', uid)
    await updateDoc(profile, { state: 'deleting' })
    const batch = writeBatch(db)
    batch.set(doc(db, 'retiredAccounts', uid), { retired: true })
    batch.delete(profile)
    await batch.commit()
    await service.deleteAccount(password)
    expect(auth.currentUser).toBeNull()
    await expect(service.login(email, password)).rejects.toThrow()
  })

  it('creates a Google-only profile and preserves it when signing in again', async () => {
    const google = GoogleAuthProvider.credential(JSON.stringify({ sub: 'fictional-google-only', email: 'google@example.com', email_verified: true, name: 'Google Example' }))
    const first = await signInWithCredential(auth, google)
    expect(await service.profile(account())).toMatchObject({ displayName: 'Google Example', state: 'active' })
    await service.logout()
    await expect(service.register('Duplicate', 'google@example.com', password)).rejects.toSatisfy(error => errorMessage(error).includes('already used'))
    expect((await signInWithCredential(auth, google)).user.uid).toBe(first.user.uid)
    await service.logout()
  }, 30_000)
})
