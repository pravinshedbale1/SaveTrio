import { useState, type FormEvent } from 'react'
import { Field, Message } from '../components/Fields'
import type { Account as UserAccount, AccountService, Profile } from '../data/contracts'
import { errorMessage } from '../lib/messages'

export function Account({ service, account, profile, onDeletionError }: {
  service: AccountService; account: UserAccount; profile: Profile; onDeletionError: () => Promise<void>
}) {
  const [confirm, setConfirm] = useState(profile.state === 'deleting')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function action(work: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try { await work() }
    catch (error) { setMessage(errorMessage(error)) }
    finally { setBusy(false) }
  }

  function remove(event: FormEvent) {
    event.preventDefault()
    void action(async () => {
      try { await service.deleteAccount(password) }
      catch (error) {
        await onDeletionError().catch(() => undefined)
        throw error
      } finally { setPassword('') }
    })
  }

  return <section className="profile-page form-stack">
    <h1>My profile</h1>
    <div className="profile-grid">
      <div className="form-stack profile-details">
        <div className="record">
          <div className="record-title"><div className="avatar" aria-hidden="true">{profile.displayName.slice(0, 1).toUpperCase()}</div><div><h2>{profile.displayName}</h2><p className="break-words">{account.email}</p></div></div>
          <p className={account.verified ? 'verified' : 'warning hint'}>{account.verified ? 'Email verified' : 'Email not verified'}</p>
          {!account.verified && profile.state === 'active' && <div className="record-actions">
            <button disabled={busy} onClick={() => void action(async () => { await service.verify(); setMessage('Verification email sent. Check your inbox.') })}>Send verification email</button>
            <button disabled={busy} onClick={() => void action(service.refresh)}>Check verification</button>
          </div>}
        </div>
        <button className="secondary" disabled={busy} onClick={() => void action(service.logout)}>Log out</button>
      </div>
      <div className="entry-form form-stack">
        <h2>Delete account</h2>
        <p className="hint">Permanently remove your profile, cards, discounts and login. A deletion marker with your random account ID prevents old sessions from recreating your data.</p>
        {confirm ? <form className="form-stack" onSubmit={remove}>
          <p className="warning">{profile.state === 'deleting' ? 'Deletion is in progress. Finish deleting your account.' : 'Are you sure you want to delete all your data? This cannot be undone.'}</p>
          {account.passwordProvider ? <Field label="Confirm your password"><input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></Field> : <p className="hint">Confirm your Google account in the popup.</p>}
          <div className="actions">{profile.state !== 'deleting' && <button type="button" className="secondary" disabled={busy} onClick={() => { setPassword(''); setConfirm(false) }}>Cancel</button>}<button className="danger" disabled={busy}>{busy ? 'Deleting…' : 'Yes, delete all my data'}</button></div>
        </form> : <button className="danger-outline" disabled={busy} onClick={() => setConfirm(true)}>Delete all my data</button>}
      </div>
    </div>
    <Message>{message}</Message>
  </section>
}
