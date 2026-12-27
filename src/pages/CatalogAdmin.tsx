import { useEffect, useState, type FormEvent } from 'react'
import { Field, Message } from '../components/Fields'
import { loginAdmin, logoutAdmin, saveCatalogCard, type CatalogRecord } from '../data/catalog'
import { errorMessage } from '../lib/messages'

const blank: CatalogRecord = { id: '', bank: '', name: '', type: 'credit' }

export function CatalogAdmin() {
  const [entries, setEntries] = useState<CatalogRecord[] | null>(null)
  const [draft, setDraft] = useState(blank)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => () => { void logoutAdmin() }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    setNotice('')
    try { await action() }
    catch (error) { setError(errorMessage(error)) }
    finally { setBusy(false) }
  }

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    void run(async () => {
      setEntries(await loginAdmin(String(form.get('email')), String(form.get('password'))))
    })
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void run(async () => {
      const saved = await saveCatalogCard(draft, draft.id)
      setEntries(current => [saved, ...(current ?? []).filter(entry => entry.id !== saved.id)])
      setNotice(draft.id ? 'Catalog entry updated.' : 'Added to the shared catalog.')
      setDraft(blank)
    })
  }

  function edit(entry: CatalogRecord) {
    setError('')
    setNotice('')
    setDraft(entry)
    window.scrollTo(0, 0)
  }

  return <div className="app-shell">
    <header className="header">
      <div className="wordmark">Savetrio<span>.</span></div>
      {entries ? <button className="secondary" disabled={busy} onClick={() => void run(async () => {
        await logoutAdmin()
        setEntries(null)
        setDraft(blank)
      })}>Log out</button> : <span className="eyebrow">Catalog admin</span>}
    </header>
    <main>
      {!entries ? <section className="auth-panel">
        <div className="auth-intro">
          <h1>Admin sign in</h1>
          <p>Manage the shared card catalog.</p>
        </div>
        <form className="form-stack auth-controls" onSubmit={login}>
          <Field label="Admin email"><input name="email" type="email" required autoComplete="username" /></Field>
          <Field label="Password"><input name="password" type="password" required autoComplete="current-password" /></Field>
          <Message>{error}</Message>
          <button className="primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in as admin'}</button>
        </form>
      </section> : <div className="wallet-layout">
        <aside className="wallet-sidebar">
          <p className="eyebrow">Catalog admin</p>
          <h1>Card catalog</h1>
          <p className="hint">Changes apply to new selections. Saved wallet cards stay private and keep their details.</p>
          <form className="entry-form form-stack mt-4" onSubmit={save}>
            <h2>{draft.id ? 'Edit card' : 'Add card'}</h2>
            <Field label="Bank name"><input required maxLength={100} value={draft.bank} onChange={e => setDraft({ ...draft, bank: e.target.value })} /></Field>
            <Field label="Card name"><input required maxLength={100} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></Field>
            <Field label="Card type"><select value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value === 'debit' ? 'debit' : 'credit' })}>
              <option value="credit">Credit</option><option value="debit">Debit</option>
            </select></Field>
            <Message>{error}</Message>
            <button className="primary" disabled={busy}>{draft.id ? 'Save changes' : 'Add to catalog'}</button>
            {draft.id && <button className="secondary" type="button" disabled={busy} onClick={() => edit(blank)}>Cancel edit</button>}
            {notice && <p role="status">{notice}</p>}
          </form>
        </aside>
        <section className="wallet-content">
          <h2>Published cards ({entries.length})</h2>
          {!entries.length && <p className="empty">The catalog is empty.</p>}
          {entries.map(entry => <article key={entry.id} className="record my-3">
            <h3>{entry.bank} · {entry.name}</h3>
            <p>{entry.type === 'credit' ? 'Credit' : 'Debit'} card</p>
            <button className="secondary" disabled={busy} onClick={() => edit(entry)}>Edit</button>
          </article>)}
        </section>
      </div>}
    </main>
  </div>
}
