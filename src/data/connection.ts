import { doc, runTransaction, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore'

export function inviteRef(db: Firestore, token: string) {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) throw new Error('This link is unavailable.')
  return doc(db, 'invites', token)
}

export function pairKey(uid: string, other: string) {
  return [uid, other].sort().join('~')
}

export async function issueLink(db: Firestore, inviter: string, displayName: string, photoURL: string) {
  const token = crypto.randomUUID()
  await setDoc(doc(db, 'invites', token), {
    inviter, displayName, photoURL, createdAt: serverTimestamp(), state: 'open', acceptedBy: '',
  })
  return token
}

export function respond(db: Firestore, uid: string, token: string, accept: boolean, photoURL: string) {
  return runTransaction(db, async transaction => {
    const link = inviteRef(db, token)
    const invitation = (await transaction.get(link)).data()
    if (!invitation || invitation.state !== 'open' || invitation.inviter === uid) {
      throw new Error('This link is unavailable.')
    }
    if (!accept) {
      transaction.update(link, { state: 'declined', acceptedBy: '' })
      return
    }
    const other = invitation.inviter
    const pair = doc(db, 'pairs', pairKey(uid, other))
    const previous = (await transaction.get(pair)).data()
    if (previous?.state === 'connected') throw new Error('You are already connected.')
    if (previous?.blockedBy.includes(true)) throw new Error('This link is unavailable.')
    const generation = (previous?.generation ?? 0) + 1
    const profile = (await transaction.get(doc(db, 'users', uid))).data()!
    transaction.update(link, { state: 'accepted', acceptedBy: uid })
    transaction.set(pair, {
      members: [uid, other].sort(), state: 'connected', blockedBy: [false, false], generation, token,
    })
    transaction.set(doc(db, 'users', uid, 'ready', other), {
      displayName: invitation.displayName, photoURL: invitation.photoURL, generation,
    })
    transaction.set(doc(db, 'users', other, 'ready', uid), {
      displayName: profile.displayName, photoURL, generation,
    })
  })
}
