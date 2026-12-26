import { Field } from './Fields'

type Props = {
  names: string[]
  value: string
  change: (name: string) => void
  allowAny?: boolean
}

export function CardName({ names, value, change, allowAny = false }: Props) {
  const retired = value && !names.includes(value)
  return <>
    <Field label="Card name">
      <select required={!allowAny} value={value} onChange={event => change(event.target.value)}>
        <option value="" disabled={!allowAny}>{allowAny ? 'Any card' : 'Choose a card'}</option>
        {retired && <option disabled value={value}>{value} (unavailable)</option>}
        {names.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </Field>
    {!names.length && <p className="hint">Card names are unavailable. Check your connection or contact the app administrator.</p>}
    {retired && names.length > 0 && <p className="warning">{allowAny ? 'Choose an available offer option.' : 'You can reduce visibility or choose an approved replacement.'}</p>}
  </>
}
