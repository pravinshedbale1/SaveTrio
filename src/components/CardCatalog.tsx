import { useState } from 'react'
import { loadCatalog, type CatalogEntry } from '../data/catalog'
import { errorMessage } from '../lib/messages'
import { Message } from './Fields'

type Catalog = Awaited<ReturnType<typeof loadCatalog>>

export function CardCatalog({ choose }: { choose: (entry: CatalogEntry) => void }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try { await action() }
    catch (error) { setError(errorMessage(error)) }
    finally { setBusy(false) }
  }

  return <div className="my-3">
    <button className="text-link" disabled={busy} aria-expanded={!!catalog} onClick={() => {
      if (catalog) setCatalog(null)
      else void run(async () => setCatalog(await loadCatalog()))
    }}>{catalog ? 'Close card catalog' : 'Browse card catalog'}</button>
    <Message>{error}</Message>
    {catalog && <section className="record">
      <h3>Shared card catalog</h3>
      {catalog.length === 0 && <p>The catalog is empty.</p>}
      {catalog.map(({ id, bank, name, type }) => <div className="my-3" key={id}>
        <p>{bank} · {name} ({type})</p>
        <button className="secondary" disabled={busy} onClick={() => choose({ bank, name, type })}>Use in my wallet</button>
      </div>)}
    </section>}
  </div>
}
