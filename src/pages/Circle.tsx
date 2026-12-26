import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Field, Message } from '../components/Fields'
import {
  answerInvite, createInvite, disconnect, markMember, readInvite, setReach,
  watchCircle, watchReach, type Member,
} from '../data/circle'
import { watchShared } from '../data/sharing'
import { errorMessage } from '../lib/messages'

const unavailable = 'This invitation is unavailable. It may have expired or already been used.'

export function Invitation({ uid }: { uid: string }) {
  const { token = '' } = useParams()
  return <Answer key={token} uid={uid} token={token} />
}

function Answer({ uid, token }: { uid: string; token: string }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let current = true
    readInvite(uid, token).then(inviter => {
      if (current) setName(inviter)
    }, () => { if (current) setError(unavailable) })
    return () => { current = false }
  }, [uid, token])

  async function answer(accept: boolean) {
    setBusy(true)
    try {
      await answerInvite(uid, token, accept)
      navigate('/circle', { replace: true })
    } catch {
      setError('Could not respond. Check your connection and open the link again. It may have expired or already been used.')
      setBusy(false)
    }
  }

  return <section className="mx-auto max-w-md record">
    <h1>Circle invitation</h1>
    {error ? <><Message>{error}</Message><Link className="text-link" to="/circle">Go to my circle</Link></>
      : name ? <>
        <p><strong>{name}</strong> invited you to join their circle.</p>
        <p className="hint">If you accept, you can each see the other’s name, photo and shared cards.</p>
        <div className="actions">
          <button className="secondary" disabled={busy} onClick={() => void answer(false)}>No</button>
          <button className="primary" disabled={busy} onClick={() => void answer(true)}>Accept</button>
        </div>
      </> : <p role="status">Checking your invitation…</p>}
  </section>
}

function InviteLink({ link, close }: { link: string; close: () => void }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setStatus('Link copied.')
    } catch { setStatus('Select the link above and copy it manually.') }
  }
  return <div className="record">
    <Field label="Invitation link"><input readOnly value={link} onFocus={event => event.target.select()} /></Field>
    <p className="hint">Send this to one person you trust. It expires after two days or one response.</p>
    <div className="flex flex-wrap gap-2">
      <a className="primary" href={'https://wa.me/?text=' + encodeURIComponent(link)} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
      <button className="secondary" onClick={() => void copy()}>Copy link</button>
      <button className="text-link" onClick={close}>Close</button>
    </div>
    {status && <p role="status" className="hint">{status}</p>}
  </div>
}

function SharedCards({ owner }: { owner: string }) {
  const [cards, setCards] = useState<string[]>([])
  useEffect(() => watchShared(owner, setCards), [owner])
  if (!cards.length) return <p className="hint">No shared cards</p>
  return <ul className="record-meta">
    {cards.map((card, index) => <li className="wrap-anywhere" key={index}><span>{card}</span></li>)}
  </ul>
}

function Person({ uid, member }: { uid: string; member: Member }) {
  const [confirm, setConfirm] = useState<'remove' | 'block' | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { uid: peer, name, photo, blocked, mark } = member
  async function change(work: () => Promise<void>) {
    setBusy(true)
    setError('')
    try { await work() }
    catch (failure) { setError(errorMessage(failure)) }
    finally { setBusy(false) }
  }
  return <article className="record">
    <div className="record-title">
      {photo ? <img className="avatar object-cover" alt="" referrerPolicy="no-referrer" src={photo} />
        : <span className="avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>}
      <h3>{name}</h3>
    </div>
    {blocked ? <button className="secondary" disabled={busy} onClick={() => void change(() => disconnect(uid, peer, 'unblock'))}>Unblock</button> : <>
      <SharedCards owner={peer} />
      <Field label={'Mark ' + name + ' as'}>
        <select value={mark} disabled={busy} onChange={event => {
          const next = event.target.value === 'Family' ? 'Family' : 'Friend'
          void change(() => markMember(uid, peer, next))
        }}><option>Friend</option><option>Family</option></select>
      </Field>
      {confirm ? <>
        <p className="warning">{confirm === 'block' ? 'Block ' + name + '? You will leave each other’s circles and cannot reconnect while blocked.'
          : 'Remove ' + name + ' from your circle? They will not receive a message.'}</p>
        <div className="actions">
          <button className="secondary" disabled={busy} onClick={() => setConfirm(null)}>Cancel</button>
          <button className="danger" disabled={busy} onClick={() => void change(() => disconnect(uid, peer, confirm))}>{confirm === 'block' ? 'Confirm block' : 'Confirm removal'}</button>
        </div>
      </> : <div className="record-actions">
        <button disabled={busy} onClick={() => setConfirm('remove')}>Remove</button>
        <button className="danger-text" disabled={busy} onClick={() => setConfirm('block')}>Block</button>
      </div>}
    </>}
    <Message>{error}</Message>
  </article>
}

export function Circle({ uid }: { uid: string }) {
  const [members, setMembers] = useState<Member[] | null>(null)
  const [reach, setValue] = useState<boolean | null>()
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const failure = () => setFailed(true)
    const stopCircle = watchCircle(uid, setMembers, failure)
    const stopReach = watchReach(uid, setValue, failure)
    return () => { stopCircle(); stopReach() }
  }, [uid, retry])

  async function action(work: () => Promise<void>) {
    setBusy(true)
    setError('')
    try { await work() }
    catch (failure) { setError(errorMessage(failure)) }
    finally { setBusy(false) }
  }
  async function invite() {
    const token = await createInvite(uid)
    const url = new URL(window.location.href)
    url.search = ''
    url.hash = '/invite/' + token
    setLink(url.href)
  }
  const connected = members?.filter(member => !member.blocked) ?? []
  const blocked = members?.filter(member => member.blocked) ?? []
  const prompt = reach === null && connected.length > 0
  const update = (enabled: boolean) => void action(() => setReach(uid, enabled))
  if (failed) return <div className="empty">
    <p role="alert">Could not load your circle. Check your connection.</p>
    <button className="secondary" onClick={() => {
      setFailed(false)
      setMembers(null)
      setValue(undefined)
      setRetry(n => n + 1)
    }}>Retry</button>
  </div>
  return <section className="mx-auto max-w-2xl">
    <div className="section-heading mt-0">
      <h1>My circle</h1>
      <button className="primary" disabled={busy} onClick={() => void action(invite)}>Invite</button>
    </div>
    <Message>{error}</Message>
    {link && <InviteLink key={link} link={link} close={() => setLink('')} />}
    {reach !== undefined && <div className="record">
      <label className="reach-label">
        My friends can reach my circle through me
        <input type="checkbox" role="switch" aria-checked={reach === true} checked={reach === true} disabled={busy} onChange={e => update(e.target.checked)} />
      </label>
      <p className="hint">If this is on, your friends can see that someone in your circle has a card. They never see the name.</p>
      {prompt && <>
        <h2>Would you like to turn this on?</h2>
        <div className="actions">
          <button className="secondary" disabled={busy} onClick={() => update(false)}>Keep off</button>
          <button className="primary" disabled={busy} onClick={() => update(true)}>Turn on</button>
        </div>
      </>}
    </div>}
    {!members ? <p role="status">Loading your circle…</p>
      : connected.length ? <>
        <p className="hint mb-3">Only you can see your Family and Friend marks.</p>
        <div className="record-grid">{connected.map(person => <Person key={person.uid} uid={uid} member={person} />)}</div>
      </> : <div className="empty"><strong>Your circle is empty</strong><p>Tap Invite to send a link to someone you trust.</p></div>}
    {blocked.length > 0 && <>
      <h2 className="my-4">Blocked people</h2>
      <div className="record-grid">{blocked.map(person => <Person key={person.uid} uid={uid} member={person} />)}</div>
    </>}
  </section>
}
