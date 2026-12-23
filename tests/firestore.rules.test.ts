import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'savetrio-rules-test',
    firestore: { rules: await readFile(resolve(process.cwd(), 'firestore.rules'), 'utf8') },
  })
})
afterAll(async () => env?.cleanup())

describe('locked Firestore rules', () => {
  it('denies reads and writes, including authenticated users', async () => {
    const db = env.authenticatedContext('fictional-person').firestore()
    await expect(getDoc(doc(db, 'users/fictional-person'))).rejects.toThrow()
    await expect(setDoc(doc(db, 'users/fictional-person'), { displayName: 'Fictional' })).rejects.toThrow()
  })
})
