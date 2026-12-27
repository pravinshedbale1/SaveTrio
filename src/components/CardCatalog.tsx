import { useEffect, useState } from 'react'
import { loadCatalog, type CatalogRecord } from '../data/catalog'
import { Field, Message } from './Fields'

export function CardCatalog({ choose }: { choose: (entry: CatalogRecord) => void }) {
  const [entries, setEntries] = useState<CatalogRecord[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let current = true
    loadCatalog().then(records => {
      if (current) setEntries(records)
    }, () => {
      if (current) setFailed(true)
    })
    return () => { current = false }
  }, [retry])

  if (failed) return <div>
    <Message>Could not load the card catalog.</Message>
    <button type="button" className="text-link" onClick={() => {
      setFailed(false)
      setRetry(n => n + 1)
    }}>Retry</button>
  </div>
  if (!entries) return <p role="status">Loading card catalog…</p>
  if (!entries.length) return <p role="status">The catalog is empty. Ask the admin to add your card.</p>
  return <Field label="Choose a card">
    <select required defaultValue="" onChange={event => {
      const entry = entries.find(item => item.id === event.target.value)
      if (entry) choose(entry)
    }}>
      <option value="" disabled>Select from the catalog</option>
      {entries.map(entry => <option key={entry.id} value={entry.id}>
        {entry.bank} · {entry.name} ({entry.type})
      </option>)}
    </select>
  </Field>
}
