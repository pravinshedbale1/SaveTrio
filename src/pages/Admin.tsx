import { useEffect, useState, type FormEvent } from 'react'
import type { AccountService, Settings } from '../data/contracts'
import { errorMessage } from '../lib/messages'
import { approvedNames, validateLabel } from '../lib/wallet'

export function Admin({ service }: { service: AccountService }) {
  const [original, setOriginal] = useState<Settings>()
  const [names, setNames] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let current = true
    service.loadSettings().then(settings => {
      if (!current) return
      setNames(settings.names.join('\n'))
      setOpen(settings.open)
      setOriginal(settings)
    }).catch(failure => {
      if (current) setError(errorMessage(failure))
    })
    return () => { current = false }
  }, [service, retry])

  async function save(event: FormEvent) {
    event.preventDefault()
    if (!original || busy) return
    setBusy(true)
    setStatus('')
    setError('')
    try {
      const list = names.split('\n').filter(line => line.trim()).map(validateLabel)
      const next = { names: approvedNames(list), open }
      await service.saveSettings(original, next)
      setOriginal(next)
      setNames(list.join('\n'))
      setStatus('Settings saved.')
    } catch (failure) {
      setError(errorMessage(failure))
    } finally {
      setBusy(false)
    }
  }

  return <section className="max-w-2xl mx-auto form-stack">
    <h1>Application settings</h1>
    {!original && !error && <p role="status">Loading settings…</p>}
    {original && <form onSubmit={save} className="form-stack" onChange={() => setStatus('')}>
      <section className="record">
        <h2>Cards</h2>
        <label className="field">Approved card names
          <textarea className="border rounded-lg p-3 text-base font-normal w-full" rows={8}
            value={names} disabled={busy} onChange={event => setNames(event.target.value)} />
        </label>
        <p className="hint">Enter one product name per line. Removing a name keeps existing cards in their owners’ wallets.</p>
        {!names.trim() && <p className="warning">Saving an empty list stops everyone from adding cards.</p>}
      </section>
      <section className="record">
        <h2>Registration</h2>
        <label className="checkbox"><input type="checkbox" checked={open} disabled={busy}
          onChange={event => setOpen(event.target.checked)} />Allow new registrations</label>
        <p className="hint">This controls new app profiles for Google and email sign-up. Existing users can still sign in.</p>
      </section>
      <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
    </form>}
    {status && <p role="status" className="verified">{status}</p>}
    {error && <><p role="alert" className="warning">{error}</p>
      <button className="secondary" disabled={busy} onClick={() => {
        setError('')
        setOriginal(undefined)
        setRetry(n => n + 1)
      }}>Reload settings</button></>}
  </section>
}
