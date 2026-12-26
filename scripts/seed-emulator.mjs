import { issueLink, pairKey, respond } from '../src/data/connection.ts'
import process from "node:process"
import console from "node:console"

import { initializeApp, deleteApp } from 'firebase/app'
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, serverTimestamp, setDoc, terminate } from 'firebase/firestore'

const project = 'demo-savetrio'
const env = process.env
const identities = ['GCLOUD_PROJECT', 'GOOGLE_CLOUD_PROJECT', 'FIREBASE_PROJECT', 'VITE_FIREBASE_PROJECT_ID']
const hosts = { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' }
const config = env.FIREBASE_CONFIG ? JSON.parse(env.FIREBASE_CONFIG) : {}
const chain = process.argv.length === 3 && process.argv[2] === '--circle'
if (identities.some(key => env[key] && env[key] !== project)
  || Object.entries(hosts).some(([key, host]) => env[key] && env[key] !== host)
  || (config.projectId && config.projectId !== project)
  || env.VITE_USE_FIREBASE_EMULATORS === 'false'
  || (!chain && process.argv.length !== 2)) {
  throw new Error('Seed stopped. Only the local demo-savetrio emulators are allowed.')
}

// Confirm the local emulator APIs are reachable before creating any accounts.
const authCheck = await globalThis.fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-savetrio/config', { redirect: 'error' })
const firestoreCheck = await globalThis.fetch('http://127.0.0.1:8080/', { redirect: 'error' })
if (!authCheck.ok || !firestoreCheck.ok) throw new Error('Start the local Firebase emulators first.')
const app = initializeApp({ apiKey: 'demo-api-key', projectId: project, authDomain: 'demo-savetrio.firebaseapp.com' })
const auth = getAuth(app)
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
const db = getFirestore(app)
connectFirestoreEmulator(db, '127.0.0.1', 8080)

try {
  const people = []
  for (const name of ['Pravin', 'Rahul', 'Amit', 'Zoya']) {
    const email = name.toLowerCase() + '@example.com'
    let user
    try { ({ user } = await createUserWithEmailAndPassword(auth, email, 'SavetrioTest123!')) }
    catch (error) {
      if (error.code !== 'auth/email-already-in-use') throw error
      ;({ user } = await signInWithEmailAndPassword(auth, email, 'SavetrioTest123!'))
    }
    await updateProfile(user, { displayName: name })
    const ref = doc(db, 'users', user.uid)
    if (!(await getDocFromServer(ref)).exists()) {
      await setDoc(ref, { displayName: name, state: 'active', createdAt: serverTimestamp() })
    }
    people.push({ uid: user.uid, name, email })
    await signOut(auth)
    console.log('Ready:', email)
  }
  if (chain) {
    let token
    for (const [index, person] of people.entries()) {
      await signInWithEmailAndPassword(auth, person.email, 'SavetrioTest123!')
      if (token) await respond(db, person.uid, token, true, '')
      if (person.name === 'Rahul' || person.name === 'Amit') {
        await setDoc(doc(db, 'users', person.uid, 'settings', 'circle'), { reach: true })
      }
      const next = people[index + 1]
      token = undefined
      if (next) {
        const pair = await getDocFromServer(doc(db, 'pairs', pairKey(person.uid, next.uid)))
        if (pair.data()?.state !== 'connected') {
          token = await issueLink(db, person.uid, person.name, '')
        }
      }
      await signOut(auth)
    }
    console.log('Connected Pravin, Rahul, Amit and Zoya in a line.')
  }
} finally {
  await terminate(db)
  await deleteApp(app)
}
