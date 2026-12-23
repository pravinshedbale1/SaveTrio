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
if (identities.some(key => env[key] && env[key] !== project)
  || Object.entries(hosts).some(([key, host]) => env[key] && env[key] !== host)
  || (config.projectId && config.projectId !== project)
  || env.VITE_USE_FIREBASE_EMULATORS === 'false'
  || process.argv.length !== 2) {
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
    await signOut(auth)
    console.log('Ready:', email)
  }
} finally {
  await terminate(db)
  await deleteApp(app)
}
