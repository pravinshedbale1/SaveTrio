import type { search } from '../lib/ready'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { AccountService } from '../data/contracts'
import { compare, newOffer, type Store, type Offer } from '../lib/prices'
import { today, validateLabel, sensitiveWarning, type Card, type Discount } from '../lib/wallet'

function newStore(): Store {
  return { name: '', price: '', delivery: '', offers: [] }
}

function field(
  label: string,
  value: string,
  update: (value: string) => void,
  kind: string | string[] = 'text',
) {
  return (
    <label className="field">
      {label}
      {Array.isArray(kind) ? (
        <select value={value} onChange={(e) => update(e.target.value)}>
          {kind.map((item) => (
            <option key={item} value={item}>
              {item || 'Choose'}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={kind === 'date' ? 'date' : 'text'}
          inputMode={kind === 'money' ? 'decimal' : 'text'}
          value={value}
          onChange={(e) => update(e.target.value)}
        />
      )}
    </label>
  )
}

function OfferForm({
  offer,
  change,
  remove,
  index,
}: {
  offer: Offer
  change: (value: Offer) => void
  remove: () => void
  index: number
}) {
  function input(key: Exclude<keyof Offer, 'emi'>, label: string, kind?: string | string[]) {
    return field(label, offer[key], (value) => change({ ...offer, [key]: value }), kind)
  }
  return (
    <section className="form-stack border-t border-emerald-100 pt-4">
      <div className="flex justify-between">
        <h3>Offer {index + 1}</h3>
        <button type="button" className="text-link" onClick={remove}>
          Remove offer
        </button>
      </div>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={offer.emi}
          onChange={(e) => change({ ...offer, emi: e.target.checked })}
        />
        EMI only
      </label>
      {offer.emi ? (
        <p className="warning">EMI offers are not supported now</p>
      ) : (
        <>
          {input('bank', 'Bank name')}
          {field('Card type', offer.type, (value) => change({ ...offer, type: value }), [
            '',
            'credit',
            'debit',
            'both',
          ])}
          {input('variant', 'Card name (leave blank for any card)')}
          {input('timing', 'When you save', ['', 'Instant', 'Cashback later'])}
          <div className="two-fields">
            {input('unit', 'Discount unit', ['percent', 'rupees'])}
            {input('value', 'Discount value', 'money')}
          </div>
          <p className="hint">Enter 0 for no limit or no minimum. Use the store’s confirmed terms.</p>
          {input('cap', 'Maximum discount (₹)', 'money')}
          {input('minimum', 'Minimum purchase (₹)', 'money')}
          {offer.timing === 'Instant' && input('extra', 'Additional cashback (₹)', 'money')}
          {input('end', 'Last date', 'date')}
          {input('together', 'Can this be used with a company discount?', ['Not sure', 'Yes', 'No'])}
        </>
      )}
    </section>
  )
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
const money = (amount: number) => currency.format(amount / 100)
type Comparison = ReturnType<typeof compare>

function Result({ item }: { item: Comparison['options'][number] }) {
  const { offer, company, own } = item
  const card =
    offer &&
    [offer.bank, offer.variant, offer.type === 'both' ? 'credit or debit' : offer.type, 'card']
      .filter(Boolean)
      .join(' ')
  function row(label: string, amount: number) {
    return (
      <div className="flex justify-between gap-2">
        <span>{label}</span>
        <strong>{money(amount)}</strong>
      </div>
    )
  }
  return (
    <article className="record break-words text-sm tabular-nums">
      <div className="flex justify-between gap-2">
        <h2>{item.store}</h2>
        <span className="verified shrink-0">May work</span>
      </div>
      <p>
        {own
          ? 'You can do this yourself'
          : 'You need someone with ' + (/^[aehiolmnrsx]/i.test(offer!.bank) ? 'an ' : 'a ') + card}
      </p>
      {offer && (
        <p className="hint">
          {card} · {offer.value}
          {offer.unit === 'percent' ? '%' : ' rupees'} · {offer.timing} · Minimum ₹{offer.minimum} ·{' '}
          {Number(offer.cap) ? 'Limit ₹' + offer.cap : 'No limit'} · Until {offer.end}
        </p>
      )}
      {row('Price', item.price)}
      {company && (
        <>
          {row(company.brand + ' ' + company.kind + ' discount', -item.companySaving)}
          {row('After discount', item.price - item.companySaving)}
        </>
      )}
      {row('Instant card discount', -item.instant || 0)}
      {row('Delivery', item.delivery)}
      <div className="border-t pt-2">{row('Pay now', item.pay)}</div>
      {row('Cashback later', item.later)}
      {!!item.ownerCashback && (
        <p className="hint">
          The card owner may get {money(item.ownerCashback)} later. Your total excludes this saving.
        </p>
      )}
      <div className="rounded-xl bg-emerald-50 p-3 text-emerald-900">
        {row('Final cost after cashback', item.final)}
      </div>
    </article>
  )
}

type Hits = ReturnType<typeof search>

function Helpers({ hits, offers }: { hits: Hits | null, offers: Offer[] }) {
  const [choice, choose] = useState('')
  const labels = [...new Set(offers.filter(o => o.bank).map(o => o.bank + ' ' + o.type))]
  const matches = hits?.filter(card => offers.some(o =>
    (!choice || choice === o.bank + ' ' + o.type) &&
    o.bank.trim().toLowerCase() === card.bank.toLowerCase() &&
    (o.type === 'both' || o.type === card.type) &&
    (!o.variant.trim() || o.variant.trim().toLowerCase() === card.variant.toLowerCase())))
  if (!labels.length) return null
  return <section className="form-stack">
    <h2>Cards in your circle</h2>
    {labels.length > 1 && <label className="field">Find a card<select value={choice} onChange={event => choose(event.target.value)}>
      <option value="">All offers</option>
      {labels.map(label => <option key={label}>{label}</option>)}
    </select></label>}
    {!matches ? <p>Waiting for circle records…</p> : !matches.length ?
      <p>Nobody in your 3 levels has this card.</p> : matches.map(card =>
      <article className="record wrap-anywhere" key={card.code}>
        <strong>{card.level === 1 ? card.friend : "Someone in " + card.friend + "’s circle"} has {/^([aeiou]|hdfc|sbi|rbl)/i.test(card.bank) ? 'an' : 'a'} {card.bank} {card.type} card. Level {card.level}</strong>
        <p className="hint">{card.confirmed ? 'Updated ' + new Date(card.confirmed).toLocaleString() : 'Update time unknown'}</p>
      </article>)}
  </section>
}

export function Purchase({ service, uid, hits }: { hits?: Hits | null; service: AccountService; uid: string }) {
  const [product, setProduct] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [stores, writeStores] = useState([newStore()])
  const [cards, setCards] = useState<Card[] | null>()
  const [discounts, setDiscounts] = useState<Discount[] | null>()
  const [error, setError] = useState('')
  const [result, setResult] = useState<Comparison>()
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => {
    const stopCards = service.watchCards(
      uid,
      (data) => {
        setCards(data)
        setResult(undefined)
      },
      () => {
        setCards(null)
        setResult(undefined)
      },
    )
    const stopDiscounts = service.watchDiscounts(
      uid,
      (data) => {
        setDiscounts(data)
        setResult(undefined)
      },
      () => {
        setDiscounts(null)
        setResult(undefined)
      },
    )
    return () => {
      stopCards()
      stopDiscounts()
    }
  }, [uid, service])
  function setStores(next: Store[]) {
    setResult(undefined)
    writeStores(next)
  }
  function update(index: number, change: Partial<Store>) {
    setStores(stores.map((store, i) => (i === index ? { ...store, ...change } : store)))
  }
  if (location.pathname === '/results' && result)
    return (
      <section className="form-stack">
        <h1>Lowest price from the offers you entered</h1>
        <p>
          {brand} · {product} · {model}
        </p>
        <strong className="discount-value">{money(result.options[0].final)}</strong>
        <Link className="secondary self-start" to="/purchase">
          Edit purchase
        </Link>
        <p className="hint">
          Prices and offers can change. Check the store and bank rules before ordering. Only cashback on your
          own card reduces your estimate.
        </p>
        {hits !== undefined && <Helpers hits={hits} offers={stores.flatMap(store => store.offers)} />}
        {result.uncertain && (
          <p className="warning">Ask the store if both can be used together. You may save more.</p>
        )}
        {stores.some((s) => s.offers.some((o) => o.emi)) && (
          <p className="warning">EMI offers are not supported now</p>
        )}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {result.options.map((item, i) => (
            <Result key={i} item={item} />
          ))}
        </div>
      </section>
    )
  return (
    <form
      onChange={() => setResult(undefined)}
      noValidate
      className="form-stack max-w-2xl mx-auto"
      onSubmit={(event) => {
        event.preventDefault()
        if (!cards || !discounts) return
        try {
          validateLabel(product)
          validateLabel(model)
          setResult(compare(brand, stores, cards, discounts, today()))
          setError('')
          navigate('/results')
          window.scrollTo(0, 0)
        } catch (failure) {
          setError('Need more details. ' + (failure as Error).message.replace(/^Need more details. /, ''))
        }
      }}
    >
      <h1>New purchase</h1>
      <p className="hint">
        Use the same brand and store names as your wallet to include your active discounts. {sensitiveWarning}
      </p>
      {field('Product name', product, setProduct)}
      {field('Brand', brand, setBrand)}
      {field('Exact model', model, setModel)}
      <p className="hint">Enter 0 for free delivery. Delivery does not count toward minimum spend.</p>
      {stores.map((store, i) => (
        <section key={i} className="entry-form form-stack">
          <div className="flex justify-between">
            <h2>Store {i + 1}</h2>
            {stores.length > 1 && (
              <button
                type="button"
                className="text-link"
                onClick={() => setStores(stores.filter((_, j) => i !== j))}
              >
                Remove store
              </button>
            )}
          </div>
          {field('Store name', store.name, (name) => update(i, { name }))}
          <div className="two-fields">
            {field('Price (₹)', store.price, (price) => update(i, { price }), 'money')}
            {field('Delivery (₹)', store.delivery, (delivery) => update(i, { delivery }), 'money')}
          </div>
          {store.offers.map((offer, j) => (
            <OfferForm
              key={j}
              index={j}
              offer={offer}
              change={(next) => update(i, { offers: store.offers.map((old, k) => (k === j ? next : old)) })}
              remove={() => update(i, { offers: store.offers.filter((_, k) => k !== j) })}
            />
          ))}
          <button
            type="button"
            className="secondary"
            onClick={() => update(i, { offers: [...store.offers, newOffer()] })}
          >
            Add offer
          </button>
        </section>
      ))}
      <button type="button" className="secondary" onClick={() => setStores([...stores, newStore()])}>
        Add store
      </button>
      {(cards === null || discounts === null) && (
        <p role="alert" className="warning">Could not load your wallet. Check your connection and try again.</p>
      )}
      {error && (
        <p role="alert" className="warning">
          {error}
        </p>
      )}
      <button className="primary" disabled={!cards || !discounts}>
        Find options
      </button>
    </form>
  )
}
