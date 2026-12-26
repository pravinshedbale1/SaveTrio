import { useState, type FormEvent } from 'react'
import { loadCatalog, publishCard, type CatalogEntry } from '../data/catalog'
import { errorMessage } from '../lib/messages'
import { Field, Message } from './Fields'

type Catalog = Awaited<ReturnType<typeof loadCatalog>>

export function CardCatalog({ uid, choose }: { uid: string; choose: (entry: CatalogEntry) => void }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    setNotice('')
    try { await action() }
    catch (error) { setError(errorMessage(error)) }
    finally { setBusy(false) }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    void run(async () => {
      const entry = await publishCard({
        bank: String(data.get('bank')), name: String(data.get('name')),
        type: data.get('type') === 'debit' ? 'debit' : 'credit',
      })
      setCatalog(current => current && { ...current, entries: [entry, ...current.entries] })
      form.reset()
      setNotice('Added to the shared catalog.')
    })
  }

  return <div className="my-3">
    <button className="text-link" disabled={busy} aria-expanded={!!catalog} onClick={() => {
      if (catalog) setCatalog(null)
      else void run(async () => setCatalog(await loadCatalog(uid)))
    }}>{catalog ? 'Close card catalog' : 'Browse card catalog'}</button>
    <Message>{error}</Message>
    {catalog && <section className="record">
      <h3>Shared card catalog</h3>
      {catalog.admin && <form className="entry-form form-stack" onSubmit={add}>
        <p>Everyone signed in can see the bank, card name and type you publish.</p>
        <Field label="Bank name"><input name="bank" required maxLength={100} /></Field>
        <Field label="Card name"><input name="name" required maxLength={100} /></Field>
        <Field label="Card type"><select name="type"><option value="credit">Credit</option><option value="debit">Debit</option></select></Field>
        <button className="primary" disabled={busy}>Add to catalog</button>
        {notice && <p role="status">{notice}</p>}
      </form>}
      {catalog.entries.length === 0 && <p>The catalog is empty.</p>}
      {catalog.entries.map(({ id, bank, name, type }) => <div className="my-3" key={id}>
        <p>{bank} · {name} ({type})</p>
        <button className="secondary" disabled={busy} onClick={() => choose({ bank, name, type })}>Use in my wallet</button>
      </div>)}
    </section>}
  </div>
}
