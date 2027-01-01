import {
  collection, deleteDoc, doc, getDocFromServer, getDocsFromServer, onSnapshot, query,
  runTransaction, serverTimestamp, setDoc, where, writeBatch, type DocumentData,
} from 'firebase/firestore'
import { getFirebase } from './firebase'
import { inviteRef, issueLink, pairKey, respond } from './connection'

export type Member = {
  uid: string
  name: string
  photo: string | null
  mark: 'Family' | 'Friend'
  blocked: boolean
}

async function picture(uid: string) {
  const user = getFirebase().auth.currentUser
  if (user?.uid !== uid) throw new Error('Please log in again.')
  const { claims } = await user.getIdTokenResult()
  return typeof claims.picture === 'string' && /^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(claims.picture)
    ? claims.picture : ''
}

export async function createInvite(uid: string) {
  const { db } = getFirebase()
  const profile = await getDocFromServer(doc(db, 'users', uid))
  return issueLink(db, uid, profile.data()!.displayName, await picture(uid))
}

export async function readInvite(uid: string, token: string): Promise<string> {
  const invitation = (await getDocFromServer(inviteRef(getFirebase().db, token))).data()
  if (!invitation || invitation.inviter === uid || invitation.state !== 'open') {
    throw new Error('This link is unavailable.')
  }
  return invitation.displayName
}

export async function answerInvite(uid: string, token: string, accept: boolean) {
  return respond(getFirebase().db, uid, token, accept, await picture(uid))
}

function reachRef(uid: string) {
  return doc(getFirebase().db, 'users', uid, 'settings', 'circle')
}

export function watchReach(uid: string, change: (reach: boolean | null) => void, failure: () => void) {
  return onSnapshot(reachRef(uid), { includeMetadataChanges: true }, snapshot => {
    if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) change(snapshot.data()?.reach ?? null)
  }, failure)
}

export function setReach(uid: string, reach: boolean) {
  return setDoc(reachRef(uid), { reach })
}

function myPairs(uid: string) {
  return query(collection(getFirebase().db, 'pairs'), where('members', 'array-contains', uid))
}

export function watchCircle(uid: string, change: (members: Member[]) => void, failure: () => void) {
  const { db } = getFirebase()
  const sources = [myPairs(uid), collection(db, 'users', uid, 'ready'), collection(db, 'users', uid, 'marks')]
  const snapshots = new Map<number, Map<string, DocumentData>>()
  const subscriptions = sources.map((source, index) => onSnapshot(source, { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return
    snapshots.set(index, new Map(snapshot.docs.map(item => [item.id, item.data()])))
    if (snapshots.size !== sources.length) return
    const members: Member[] = []
    for (const pair of snapshots.get(0)!.values()) {
      const position = pair.members.indexOf(uid)
      const peer = pair.members[1 - position]
      const blocked = pair.blockedBy[position]
      if (blocked) {
        members.push({ uid: peer, blocked, name: 'Blocked person', photo: null, mark: 'Friend' })
        continue
      }
      const profile = snapshots.get(1)!.get(peer)
      if (pair.state !== 'connected' || profile?.generation !== pair.generation) continue
      const label = snapshots.get(2)!.get(peer)
      const mark = label?.generation === pair.generation ? label!.mark : 'Friend'
      members.push({ uid: peer, name: profile!.displayName, photo: profile!.photoURL || null, mark, blocked })
    }
    change(members)
  }, failure))
  return () => subscriptions.forEach(stop => stop())
}

export async function markMember(uid: string, peer: string, mark: Member['mark']) {
  const { db } = getFirebase()
  await runTransaction(db, async transaction => {
    const pair = (await transaction.get(doc(db, 'pairs', pairKey(uid, peer)))).data()
    if (pair?.state !== 'connected') throw new Error('This connection has ended.')
    transaction.set(doc(db, 'users', uid, 'marks', peer), { generation: pair.generation, mark })
  })
}

export async function disconnect(uid: string, peer: string, action: 'remove' | 'block' | 'unblock') {
  const { db } = getFirebase()
  await runTransaction(db, async transaction => {
    const ref = doc(db, 'pairs', pairKey(uid, peer))
    const pair = (await transaction.get(ref)).data()!
    const blockedBy = [...pair.blockedBy]
    blockedBy[pair.members.indexOf(uid)] = action === 'block'
    transaction.update(ref, {
      blockedBy, state: 'removed', token: '', generation: pair.generation + 1,
      removedAt: pair.state === 'connected' ? serverTimestamp() : pair.removedAt,
    })
    transaction.delete(doc(db, 'users', uid, 'ready', peer))
    transaction.delete(doc(db, 'users', peer, 'ready', uid))
    transaction.delete(doc(db, 'users', uid, 'marks', peer))
  })
}

export async function clearCircle(uid: string) {
  const { db } = getFirebase()
  const invites = await getDocsFromServer(query(collection(db, 'invites'), where('inviter', '==', uid)))
  for (const invite of invites.docs) await setDoc(invite.ref, { state: 'retired' })
  const pairs = await getDocsFromServer(myPairs(uid))
  for (const pair of pairs.docs) {
    const peer = pair.data().members.find((id: string) => id !== uid)
    const batch = writeBatch(db)
    batch.delete(pair.ref)
    batch.delete(doc(db, 'users', uid, 'ready', peer))
    batch.delete(doc(db, 'users', peer, 'ready', uid))
    await batch.commit()
  }
  await deleteDoc(reachRef(uid))
  if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS !== "false") await deleteDoc(doc(db, "users", uid, "settings", "sent"))
}
