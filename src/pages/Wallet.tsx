import { CardCatalog } from '../components/CardCatalog'
import { Link } from "react-router-dom"
import { useEffect, useState, type FormEvent } from 'react'
import { Field, Message } from '../components/Fields'
import type { AccountService } from '../data/contracts'
import { accountService } from '../data/account'
import { shareCard, watchSharedIds } from '../data/sharing'
import { errorMessage } from '../lib/messages'
import { discountStatus, hasLongNumber, newCard, newDiscount, privacyWarning, sensitiveWarning, toPaise, today, validateLabel, visibility, type Card, type Discount, type Saved } from '../lib/wallet'

function newRecordId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('')
}

function CardForm({ initial, save, cancel }: { initial: Card; save: (card: Card) => Promise<void>; cancel: () => void }) {
  const [card, setCard] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try { await save({ ...card, bank: validateLabel(card.bank), name: validateLabel(card.name) }) }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }
  return <form className="entry-form form-stack" onSubmit={submit}>
    <Field label="Bank name"><input required placeholder="e.g. HDFC" value={card.bank} onChange={e => setCard({ ...card, bank: e.target.value })} /></Field>
    <Field label="Card name"><input required placeholder="e.g. Millennia" value={card.name} onChange={e => setCard({ ...card, name: e.target.value })} /></Field>
    <Field label="Card type"><select value={card.type} onChange={e => setCard({ ...card, type: e.target.value as Card['type'] })}><option value="credit">Credit</option><option value="debit">Debit</option></select></Field>
    <Field label="Who can see it"><select value={card.maxLevel} onChange={e => setCard({ ...card, maxLevel: Number(e.target.value) as Card['maxLevel'] })}>
      {visibility.map((label, value) => <option key={value} value={value}>{label}</option>)}
    </select></Field>
    {card.maxLevel >= 2 && <p className="hint warning">{privacyWarning}</p>}
    <label className="checkbox"><input type="checkbox" checked={card.paused} onChange={e => setCard({ ...card, paused: e.target.checked })} /> Pause this card</label>
    <Message>{error}</Message>
    <div className="actions"><button type="button" className="secondary" disabled={busy} onClick={cancel}>Cancel</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save card'}</button></div>
  </form>
}

function DiscountForm({ initial, save, cancel }: { initial: Discount; save: (discount: Discount) => Promise<void>; cancel: () => void }) {
  const [discount, setDiscount] = useState(initial)
  const [value, setValue] = useState(initial.value ? String(initial.value / 100) : '')
  const [cap, setCap] = useState(initial.cap ? String(initial.cap / 100) : '')
  const [uses, setUses] = useState(String(initial.usesLeft))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  function update<K extends keyof Discount>(key: K, value: Discount[K]) { setDiscount(previous => ({ ...previous, [key]: value })) }
  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if ([value, cap, uses].some(hasLongNumber)) throw new Error(sensitiveWarning)
      const amount = toPaise(value)
      if (amount <= 0 || (discount.unit === 'percent' && amount > 10000)) throw new Error('Enter a valid discount amount.')
      if (!/^\d{1,6}$/.test(uses)) throw new Error('Enter a valid number of uses left.')
      if (!discount.endsAt || !discount.checkedAt || discount.checkedAt > today()) throw new Error('Enter valid dates.')
      await save({ ...discount, brand: validateLabel(discount.brand), store: validateLabel(discount.store), value: amount, cap: cap ? toPaise(cap) : 0, usesLeft: Number(uses) })
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }
  return <form className="entry-form form-stack" onSubmit={submit}>
    <Field label="Discount type"><select value={discount.kind} onChange={e => update('kind', e.target.value as Discount['kind'])}><option value="company">Company</option><option value="family">Family</option></select></Field>
    <Field label="Brand"><input required value={discount.brand} onChange={e => update('brand', e.target.value)} placeholder="e.g. Example Brand" /></Field>
    <div className="two-fields">
      <Field label="Discount unit"><select value={discount.unit} onChange={e => update('unit', e.target.value as Discount['unit'])}><option value="percent">Percent (%)</option><option value="rupees">Rupees (₹)</option></select></Field>
      <Field label="Discount value"><input required inputMode="decimal" value={value} onChange={e => setValue(e.target.value)} /></Field>
    </div>
    <Field label="Maximum limit (₹)"><input inputMode="decimal" placeholder="Leave blank if no limit" value={cap} onChange={e => setCap(e.target.value)} /></Field>
    <div className="two-fields">
      <Field label="Last valid date"><input required type="date" value={discount.endsAt} onChange={e => update('endsAt', e.target.value)} /></Field>
      <Field label="Uses left this year"><input required inputMode="numeric" value={uses} onChange={e => setUses(e.target.value)} /></Field>
    </div>
    <Field label="Who can use it"><select value={discount.audience} onChange={e => update('audience', e.target.value as Discount['audience'])}>{['Only me', 'Family', 'Friends', 'Not sure'].map(option => <option key={option}>{option}</option>)}</select></Field>
    <Field label="Where it works (store or website)"><input required value={discount.store} onChange={e => update('store', e.target.value)} /></Field>
    <Field label="Can be used with a card offer"><select value={discount.together} onChange={e => update('together', e.target.value as Discount['together'])}>{['Yes', 'No', 'Not sure'].map(option => <option key={option}>{option}</option>)}</select></Field>
    {discount.kind === 'company' && <>
      <Field label="I still work here"><select value={discount.stillEmployed ? 'Yes' : 'No'} onChange={e => update('stillEmployed', e.target.value === 'Yes')}><option>Yes</option><option>No</option></select></Field>
      <Field label="Last checked"><input required type="date" max={today()} value={discount.checkedAt} onChange={e => update('checkedAt', e.target.value)} /></Field>
    </>}
    <p className="hint warning">Please read your company rules before you share this.</p>
    <Message>{error}</Message>
    <div className="actions"><button type="button" className="secondary" disabled={busy} onClick={cancel}>Cancel</button><button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save discount'}</button></div>
  </form>
}

export function Wallet({ service, uid, name, initialTab = 'cards' }: {
  service: AccountService; uid: string; name: string; initialTab?: 'cards' | 'discounts'
}) {
  const [tab, setTab] = useState(initialTab)
  const [cards, setCards] = useState<Saved<Card>[] | null>(null)
  const [sharedIds, setSharedIds] = useState<string[]>([])
  const [discounts, setDiscounts] = useState<Saved<Discount>[] | null>(null)
  const [editingCard, setEditingCard] = useState<{ id: string; value: Card; create: boolean } | null>(null)
  const [editingDiscount, setEditingDiscount] = useState<{ id: string; value: Discount; create: boolean } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (service === accountService) return watchSharedIds(uid, setSharedIds)
  }, [service, uid])
  useEffect(() => {
    const fail = (e: unknown) => setError(errorMessage(e))
    const cardsOff = service.watchCards(uid, setCards, fail)
    const discountsOff = service.watchDiscounts(uid, setDiscounts, fail)
    return () => { cardsOff(); discountsOff() }
  }, [service, uid, retry])
  async function action(work: () => Promise<void>) {
    setBusy(true)
    setError('')
    try { await work() } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }
  const editing = Boolean(editingCard || editingDiscount)
  const records = tab === 'cards' ? cards : discounts
  return <div className="wallet-layout">
    <aside className="wallet-sidebar">
      <div className="wallet-heading"><p className="eyebrow">Your private wallet</p><h1>Hi, {name}</h1><p>Manage the cards and discounts you can use.</p></div>
      <Link className="primary mt-4" to="/purchase">New purchase</Link>
      <div className="summary"><div><span>My cards</span><strong>{cards?.length ?? '–'}</strong></div><div><span>My discounts</span><strong>{discounts?.length ?? '–'}</strong></div></div>
      <div className="tabs" aria-label="Wallet sections">
        <button disabled={editing || busy} aria-pressed={tab === 'cards'} onClick={() => setTab('cards')}>My cards</button>
        <button disabled={editing || busy} aria-pressed={tab === 'discounts'} onClick={() => setTab('discounts')}>My discounts</button>
      </div>
    </aside>
    <section className="wallet-content">
      <div className="section-heading"><h2>{tab === 'cards' ? 'My cards' : 'My discounts'}</h2>
        {!editing && <button disabled={busy || !records} className="primary compact" onClick={() => tab === 'cards' ? setEditingCard({ id: newRecordId(), value: newCard(), create: true }) : setEditingDiscount({ id: newRecordId(), value: newDiscount(), create: true })}>+ Add {tab === 'cards' ? 'card' : 'discount'}</button>}
      </div>
      <Message>{error}</Message>
      {error && <button className="text-link" onClick={() => { setError(''); setRetry(n => n + 1) }}>Retry loading</button>}
      {tab === 'cards' && !editing && !busy && service === accountService && <CardCatalog key={uid} uid={uid} choose={entry => {
        setEditingCard({ id: newRecordId(), value: { ...newCard(), ...entry }, create: true })
      }} />}
      {editingCard && <CardForm initial={editingCard.value} cancel={() => setEditingCard(null)} save={async card => { await service.saveCard(uid, editingCard.id, card, editingCard.create); setEditingCard(null) }} />}
      {editingDiscount && <DiscountForm initial={editingDiscount.value} cancel={() => setEditingDiscount(null)} save={async discount => { await service.saveDiscount(uid, editingDiscount.id, discount, editingDiscount.create); setEditingDiscount(null) }} />}
      {!records && !error && <p role="status" className="empty">Loading your {tab}…</p>}
      {records?.length === 0 && !editing && <div className="empty"><strong>No {tab} yet</strong><p>Add your first {tab === 'cards' ? 'card' : 'discount'} to get started.</p></div>}
      <div className="record-grid">
        {tab === 'cards' && cards?.map(({ id, ...card }) => <article key={id} className="record">
          <div className="record-title"><div className="card-icon" aria-hidden="true">▤</div><div><h3>{card.bank} · {card.name}</h3><p>{card.type === 'credit' ? 'Credit' : 'Debit'} card</p></div></div>
          <div className="record-meta"><span>{visibility[card.maxLevel]}</span><span>{card.paused ? 'Paused' : 'Active'}</span></div>
          {card.maxLevel > 0 && !card.paused && (sharedIds.includes(id)
            ? <p className="verified">Shared with my circle</p>
            : <button className="secondary" disabled={editing || busy} onClick={() => void action(() => shareCard(uid, id))}>Share with my circle</button>)}
          <div className="record-actions">
            <button disabled={editing || busy} onClick={() => setEditingCard({ id, value: card, create: false })}>Edit</button>
            <button disabled={editing || busy} onClick={() => void action(() => service.saveCard(uid, id, { ...card, paused: !card.paused }))}>{card.paused ? 'Resume' : 'Pause'}</button>
            <button className="danger-text" disabled={editing || busy} onClick={() => void action(() => service.remove(uid, 'cards', id))}>Delete</button>
          </div>
        </article>)}
        {tab === 'discounts' && discounts?.map(({ id, ...discount }) => <article key={id} className="record">
          <div className="record-title"><div className="card-icon" aria-hidden="true">%</div><div><h3>{discount.brand}</h3><p>{discount.kind === 'company' ? 'Company' : 'Family'} discount · {discount.store}</p></div></div>
          <p className="discount-value">{discount.unit === 'rupees' ? '₹' : ''}{discount.value / 100}{discount.unit === 'percent' ? '%' : ''} off</p>
          <p className="hint">Limit: {discount.cap ? '₹' + discount.cap / 100 : 'No limit'} · {discount.usesLeft} uses left · Until {discount.endsAt}</p>
          <div className="record-meta"><span>{discount.audience}</span><span>{discountStatus(discount)}</span></div>
          <p className="hint">With a card offer: {discount.together}{discount.kind === 'company' && ' · Last checked: ' + discount.checkedAt}</p>
          <div className="record-actions"><button disabled={editing || busy} onClick={() => setEditingDiscount({ id, value: discount, create: false })}>Edit</button><button disabled={editing || busy} className="danger-text" onClick={() => void action(() => service.remove(uid, 'discounts', id))}>Delete</button></div>
        </article>)}
      </div>
      <p className="hint safety-note">Never enter a card number, CVV, expiry date or OTP. Your full wallet is private.</p>
    </section>
  </div>
}
