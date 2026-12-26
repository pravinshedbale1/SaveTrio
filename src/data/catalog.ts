import { addDoc, collection, doc, getDocFromServer, getDocsFromServer, orderBy, query } from 'firebase/firestore'
import { getFirebase } from './firebase'
import { validateLabel, type Card } from '../lib/wallet'

export type CatalogEntry = Pick<Card, 'bank' | 'name' | 'type'>

export async function loadCatalog(uid: string) {
  const { db } = getFirebase()
  const [role, records] = await Promise.all([
    getDocFromServer(doc(db, 'catalogAdmins', uid)),
    getDocsFromServer(query(collection(db, 'cardCatalog'), orderBy('bank'))),
  ])
  return {
    admin: role.exists(),
    entries: records.docs.map(item => ({ id: item.id, ...item.data() as CatalogEntry })),
  }
}

export async function publishCard(card: CatalogEntry) {
  const { db } = getFirebase()
  const label = { bank: validateLabel(card.bank), name: validateLabel(card.name), type: card.type }
  const record = await addDoc(collection(db, 'cardCatalog'), label)
  return { id: record.id, ...label }
}
