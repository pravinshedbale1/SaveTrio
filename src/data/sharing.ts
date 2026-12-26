import { collection, doc, onSnapshot, runTransaction } from 'firebase/firestore'
import { getFirebase } from './firebase'

export async function shareCard(uid: string, id: string) {
  const { db } = getFirebase()
  await runTransaction(db, async transaction => {
    const card = await transaction.get(doc(db, 'users', uid, 'cards', id))
    if (!card.exists() || card.data().paused || !card.data().maxLevel) {
      throw new Error('Check the visibility of this card before sharing.')
    }
    const { bank, name, type } = card.data()
    transaction.set(doc(db, 'users', uid, 'shared', id), { bank, name, type })
  })
}

export function watchShared(owner: string, callback: (cards: string[]) => void) {
  const { db } = getFirebase()
  return onSnapshot(collection(db, 'users', owner, 'shared'), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache) return
    callback(snapshot.docs.map(record => {
      const { bank, name, type } = record.data()
      return `${bank} · ${name} (${type})`
    }))
  }, () => callback([]))
}

export function watchSharedIds(uid: string, callback: (ids: string[]) => void) {
  const { db } = getFirebase()
  return onSnapshot(collection(db, 'users', uid, 'shared'), snapshot => {
    callback(snapshot.docs.map(record => record.id))
  }, () => callback([]))
}
