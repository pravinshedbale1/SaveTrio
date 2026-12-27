import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { addDoc, collection, doc, getDocFromServer, getDocsFromServer, orderBy, query, updateDoc, type Firestore } from 'firebase/firestore'
import { getAdminFirebase, getFirebase } from './firebase'
import { validateLabel, type Card } from '../lib/wallet'

export type CatalogEntry = Pick<Card, 'bank' | 'name' | 'type'>
export type CatalogRecord = CatalogEntry & { id: string }

async function readEntries(db: Firestore): Promise<CatalogRecord[]> {
  const records = await getDocsFromServer(query(collection(db, 'cardCatalog'), orderBy('bank')))
  return records.docs.map(item => ({ id: item.id, ...item.data() as CatalogEntry }))
}

export function loadCatalog() {
  return readEntries(getFirebase().db)
}

export async function loginAdmin(email: string, password: string) {
  const { auth, db } = getAdminFirebase()
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password)
  try {
    const role = await getDocFromServer(doc(db, 'catalogAdmins', user.uid))
    if (!role.exists()) throw new Error('This account does not have catalog access.')
    return await readEntries(db)
  } catch (error) {
    await signOut(auth)
    throw error
  }
}

export function logoutAdmin() {
  return signOut(getAdminFirebase().auth)
}

export async function saveCatalogCard(card: CatalogEntry, id?: string): Promise<CatalogRecord> {
  const { db } = getAdminFirebase()
  const label = { bank: validateLabel(card.bank), name: validateLabel(card.name), type: card.type }
  if (id) {
    await updateDoc(doc(db, 'cardCatalog', id), label)
    return { id, ...label }
  }
  const record = await addDoc(collection(db, 'cardCatalog'), label)
  return { id: record.id, ...label }
}
