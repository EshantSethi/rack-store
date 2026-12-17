import { useState } from 'react'
import { detectBrand, formatCardNumber, formatExpiry, validateCard, type CardFields } from '../../lib/payment'

type Props = {
  card: CardFields
  onChange: (card: CardFields) => void
}

const BRAND_LABEL = { visa: 'VISA', mastercard: 'Mastercard', rupay: 'RuPay' }

export default function CardForm({ card, onChange }: Props) {
  // only show an error once the person has left the field
  const [touched, setTouched] = useState<Partial<Record<keyof CardFields, boolean>>>({})
  const errors = validateCard(card)
  const brand = detectBrand(card.number)

  const err = (k: keyof CardFields) => (touched[k] ? errors[k] : undefined)
  const blur = (k: keyof CardFields) => () => setTouched((t) => ({ ...t, [k]: true }))

  return (
    <div className="card-form">
      <p className="demo-note">
        Demo checkout. Don't use a real card. Try <span className="mono">4111 1111 1111 1111</span>.
      </p>

      <div className="field">
        <label htmlFor="cc-number">Card number</label>
        <div className="cc-number-wrap">
          <input
            id="cc-number"
            className="input mono"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000 0000"
            value={card.number}
            onChange={(e) => onChange({ ...card, number: formatCardNumber(e.target.value) })}
            onBlur={blur('number')}
            aria-invalid={err('number') ? true : undefined}
            aria-describedby="cc-number-msg"
          />
          <span className={`cc-brand ${brand ? 'is-known' : ''}`} aria-live="polite">
            {brand ? BRAND_LABEL[brand] : ''}
          </span>
        </div>
        <p id="cc-number-msg" className={err('number') ? 'field-error' : 'sr-only'}>
          {err('number') ?? (brand ? `${BRAND_LABEL[brand]} card` : '')}
        </p>
      </div>

      <div className="cc-row">
        <div className="field">
          <label htmlFor="cc-exp">Expiry (MM/YY)</label>
          <input
            id="cc-exp"
            className="input mono"
            inputMode="numeric"
            autoComplete="off"
            placeholder="MM/YY"
            value={card.expiry}
            onChange={(e) => onChange({ ...card, expiry: formatExpiry(e.target.value) })}
            onBlur={blur('expiry')}
            aria-invalid={err('expiry') ? true : undefined}
            aria-describedby={err('expiry') ? 'cc-exp-err' : undefined}
          />
          {err('expiry') && <p id="cc-exp-err" className="field-error">{err('expiry')}</p>}
        </div>
        <div className="field">
          <label htmlFor="cc-cvv">CVV</label>
          <input
            id="cc-cvv"
            className="input mono"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            placeholder="•••"
            value={card.cvv}
            onChange={(e) => onChange({ ...card, cvv: e.target.value.replace(/\D/g, '') })}
            onBlur={blur('cvv')}
            aria-invalid={err('cvv') ? true : undefined}
            aria-describedby={err('cvv') ? 'cc-cvv-err' : undefined}
          />
          {err('cvv') && <p id="cc-cvv-err" className="field-error">{err('cvv')}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="cc-name">Name on card</label>
        <input
          id="cc-name"
          className="input"
          autoComplete="off"
          value={card.name}
          onChange={(e) => onChange({ ...card, name: e.target.value })}
          onBlur={blur('name')}
          aria-invalid={err('name') ? true : undefined}
          aria-describedby={err('name') ? 'cc-name-err' : undefined}
        />
        {err('name') && <p id="cc-name-err" className="field-error">{err('name')}</p>}
      </div>
    </div>
  )
}
