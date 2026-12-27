import { initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, initializeAuth, inMemoryPersistence } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'

type Client = ReturnType<typeof createClient>
let wallet: Client | undefined
let catalogAdmin: Client | undefined

export function getFirebase() {
  return wallet ??= createClient(false)
}

export function getAdminFirebase() {
  return catalogAdmin ??= createClient(true)
}

function createClient(admin: boolean) {
  // Local development defaults to the fictional project, even if live settings exist.
  const emulator = import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'false'
  const config = emulator ? {
    apiKey: 'demo-api-key', authDomain: 'demo-savetrio.firebaseapp.com', projectId: 'demo-savetrio',
  } : {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  }
  if (!config.apiKey || !config.projectId || !config.authDomain) {
    throw new Error('Firebase is not configured. Start the local emulators to use Savetrio.')
  }
  const app: FirebaseApp = admin ? initializeApp(config, 'catalog-admin') : initializeApp(config)
  // The admin session never signs the member app in or persists after a reload.
  const auth = admin ? initializeAuth(app, { persistence: inMemoryPersistence }) : getAuth(app)
  if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  const db = getFirestore(app)
  if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8080)
  return { app, auth, db }
}
