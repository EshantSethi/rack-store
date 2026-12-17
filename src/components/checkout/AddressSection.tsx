import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import type { Address } from '../../data/addresses'

type Props = {
  addresses: Address[]
  selectedId: string
  onSelect: (id: string) => void
  onAdd: (a: Address) => void
}

type Draft = Omit<Address, 'id' | 'label'>
const emptyDraft: Draft = { name: '', phone: '', line: '', city: '', pincode: '' }

function validate(d: Draft) {
  const e: Partial<Record<keyof Draft, string>> = {}
  if (d.name.trim().length < 2) e.name = 'Enter a name'
  if (!/^[6-9]\d{9}$/.test(d.phone)) e.phone = 'Enter a 10-digit mobile number'
  if (d.line.trim().length < 8) e.line = 'Add house no., street and area'
  if (d.city.trim().length < 2) e.city = 'Enter city'
  if (!/^[1-9]\d{5}$/.test(d.pincode)) e.pincode = 'Pincode is 6 digits'
  return e
}

export default function AddressSection({ addresses, selectedId, onSelect, onAdd }: Props) {
  const [mode, setMode] = useState<'view' | 'pick' | 'new'>('view')
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [submitted, setSubmitted] = useState(false)
  const selected = addresses.find((a) => a.id === selectedId)!
  const errors = validate(draft)

  function save(e: FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length > 0) return
    const id = `new-${Date.now()}`
    onAdd({ ...draft, id, label: 'Other' })
    onSelect(id)
    setDraft(emptyDraft)
    setSubmitted(false)
    setMode('view')
  }

  const field = (key: keyof Draft, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => {
    const err = submitted ? errors[key] : undefined
    return (
      <div className="field">
        <label htmlFor={`addr-${key}`}>{label}</label>
        <input
          id={`addr-${key}`}
          className="input"
          value={draft[key]}
          onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `addr-${key}-err` : undefined}
          {...props}
        />
        {err && (
          <p id={`addr-${key}-err`} className="field-error">
            {err}
          </p>
        )}
      </div>
    )
  }

  return (
    <section className="co-section" aria-labelledby="addr-h">
      <div className="co-section-head">
        <h2 id="addr-h">
          <span className="co-step mono">1</span> Delivery address
        </h2>
        {mode === 'view' && (
          <button className="link-btn" onClick={() => setMode('pick')}>
            Change
          </button>
        )}
      </div>

      {mode === 'view' && <AddressBlock address={selected} />}

      {mode === 'pick' && (
        <div className="addr-pick">
          <fieldset>
            <legend className="sr-only">Choose an address</legend>
            {addresses.map((a) => (
              <label key={a.id} className={`addr-option ${a.id === selectedId ? 'is-on' : ''}`}>
                <input
                  type="radio"
                  name="address"
                  checked={a.id === selectedId}
                  onChange={() => {
                    onSelect(a.id)
                    setMode('view')
                  }}
                />
                <AddressBlock address={a} />
              </label>
            ))}
          </fieldset>
          <div className="addr-actions">
            <button className="btn btn-ghost" onClick={() => setMode('new')}>
              + Add new address
            </button>
            <button className="link-btn" onClick={() => setMode('view')}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {mode === 'new' && (
        <form className="addr-form" onSubmit={save} noValidate>
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('phone', 'Mobile number', { inputMode: 'numeric', maxLength: 10, autoComplete: 'tel-national' })}
          {field('line', 'House no., street, area', { autoComplete: 'street-address' })}
          <div className="addr-row">
            {field('city', 'City', { autoComplete: 'address-level2' })}
            {field('pincode', 'Pincode', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })}
          </div>
          <div className="addr-actions">
            <button type="submit" className="btn">
              Save &amp; deliver here
            </button>
            <button type="button" className="link-btn" onClick={() => setMode('pick')}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

function AddressBlock({ address }: { address: Address }) {
  return (
    <div className="addr-block">
      <p>
        <strong>{address.name}</strong> <span className="addr-label mono">{address.label}</span>
      </p>
      <p>
        {address.line}, {address.city} – {address.pincode}
      </p>
      <p className="muted mono">+91 {address.phone}</p>
    </div>
  )
}
