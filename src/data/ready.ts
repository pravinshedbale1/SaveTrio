import { collection, doc, onSnapshot, serverTimestamp, writeBatch, type DocumentData } from 'firebase/firestore'
import { getFirebase } from './firebase'
import { prepare, readSummary, search, type Records, type Entry } from '../lib/ready'
import type { Discount } from '../lib/wallet'

export const localCircle = import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'false'

async function fingerprint(generation: number, summary: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify([generation, summary]))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

export function maintain(uid: string, show: (results: ReturnType<typeof search> | null) => void, db = getFirebase().db) {
  const user = doc(db, 'users', uid)
  const paths = ['ready','cards','shared','marks','discounts','settings']
  const inputs = new Map<string, Map<string, DocumentData>>()
  let timer: ReturnType<typeof setTimeout>
  let stopped = false
  let writing = false
  let dirty = false
  function schedule(delay = 150) {
    clearTimeout(timer)
    if (!stopped) timer = setTimeout(refresh, delay)
  }
  async function refresh() {
    if (writing) {
      dirty = true
      return
    }
    dirty = false
    if (stopped || inputs.size !== paths.length) return
    const friends = inputs.get('ready')!
    const records: Records = new Map()
    for (const [id, data] of friends) records.set(id, readSummary(data.summary))
    const cards = inputs.get('cards')!
    show(search(records, new Set(cards.keys())).map(hit => ({ ...hit, friend: friends.get(hit.friend)!.displayName })))
    const own: Entry[] = []
    for (const [code] of inputs.get('shared')!) {
      const card = cards.get(code)
      if (card?.maxLevel && !card.paused && card.catalogId)
        own.push({ code, catalogId: card.catalogId, bank: card.bank, variant: card.name, type: card.type, maxLevel: card.maxLevel, level: 1, confirmed: 0 })
    }
    const settings = inputs.get('settings')!
    const previous = settings.get('sent') ?? {}
    const sent: Record<string,string> = {}
    const updates = []
    writing = true
    try {
      for (const [peer, data] of friends) {
        const mark = inputs.get('marks')!.get(peer)
        const summary = prepare(own, records, peer, settings.get('circle')?.reach === true,
          [...inputs.get('discounts')!.values()] as Discount[], mark?.generation === data.generation && mark?.mark === 'Family')
        // Withdraw an oversized fixture rather than leaving an obsolete grant behind.
        if (summary.cards.length > 12) summary.cards = []
        if (summary.discounts.length > 6) summary.discounts = []
        sent[peer] = await fingerprint(data.generation, summary)
        if (sent[peer] !== previous[peer]) updates.push({ peer, summary })
      }
      if (!updates.length && Object.keys(previous).length === friends.size) return
      for (let i = 0; i < updates.length && !stopped; i += 5) {
        const batch = writeBatch(db)
        for (const { peer, summary } of updates.slice(i,i+5)) {
          for (const card of summary.cards) if (card.level === 1) card.confirmed = Date.now()
          batch.update(doc(db,'users',peer,'ready',uid), { summary, updatedAt: serverTimestamp() })
        }
        await batch.commit()
      }
      if (!stopped) {
        const batch = writeBatch(db)
        batch.set(doc(user,'settings','sent'), sent)
        await batch.commit()
      }
    } catch {
      schedule(5000)
    } finally {
      writing = false
      if (dirty) schedule()
    }
  }
  const stops = paths.map(path => onSnapshot(collection(user,path), { includeMetadataChanges:true }, snapshot => {
    if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
      if (snapshot.metadata.fromCache && !stopped) show(null)
      return
    }
    inputs.set(path,new Map(snapshot.docs.map(item => [item.id,item.data()])))
    schedule()
  }, () => {
    inputs.delete(path)
    show(null)
  }))
  return () => {
    stopped = true
    clearTimeout(timer)
    stops.forEach(stop => stop())
  }
}
