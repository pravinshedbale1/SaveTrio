import { initializeApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

let app: FirebaseApp | undefined
let auth: Auth | undefined
let db: Firestore | undefined

export function getFirebase() {
  if (!app) {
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
    app = initializeApp(config)
    auth = getAuth(app)
    if (emulator) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    db = getFirestore(app)
    if (emulator) connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }
  return { app, auth: auth!, db: db! }
}
