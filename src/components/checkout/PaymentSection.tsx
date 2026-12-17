import { useState } from 'react'
import { allBanks, popularBanks, upiApps } from '../../data/banks'
import { formatINR } from '../../lib/format'
import { COD_LIMIT } from '../../lib/pricing'
import { validateUpiId, type PayMethod, type PaymentState } from '../../lib/payment'
import CardForm from './CardForm'

type Props = {
  payment: PaymentState
  onChange: (p: PaymentState) => void
  payable: number
  disabled: boolean
}

const METHODS: { id: PayMethod; label: string; hint: string }[] = [
  { id: 'upi', label: 'UPI', hint: 'Google Pay, PhonePe, Paytm or any UPI ID' },
  { id: 'card', label: 'Credit / debit card', hint: 'Visa, Mastercard, RuPay' },
  { id: 'netbanking', label: 'Net banking', hint: 'All major banks' },
  { id: 'cod', label: 'Cash on delivery', hint: `For orders under ${formatINR(COD_LIMIT)}` },
]

export default function PaymentSection({ payment, onChange, payable, disabled }: Props) {
  const [upiTouched, setUpiTouched] = useState(false)
  const codAllowed = payable < COD_LIMIT
  const upiError = payment.upiApp ? null : validateUpiId(payment.upiId)

  const set = (patch: Partial<PaymentState>) => onChange({ ...payment, ...patch })

  return (
    <section className="co-section" aria-labelledby="pay-h">
      <div className="co-section-head">
        <h2 id="pay-h">
          <span className="co-step mono">2</span> Payment
        </h2>
        <span className="secure mono">🔒 Secure · mocked</span>
      </div>

      <fieldset className="pay-methods" disabled={disabled}>
        <legend className="sr-only">Payment method</legend>
        {METHODS.map((m) => {
          const isCod = m.id === 'cod'
          const off = isCod && !codAllowed
          const open = payment.method === m.id
          return (
            <div key={m.id} className={`pay-method ${open ? 'is-open' : ''} ${off ? 'is-off' : ''}`}>
              <label className="pay-method-head">
                <input
                  type="radio"
                  name="method"
                  value={m.id}
                  checked={open}
                  disabled={off}
                  onChange={() => set({ method: m.id })}
                />
                <span>
                  <strong>{m.label}</strong>
                  <span className="pay-hint">
                    {off ? `Not available for orders of ${formatINR(COD_LIMIT)} or more` : m.hint}
                  </span>
                </span>
              </label>

              {open && m.id === 'upi' && (
                <div className="pay-body">
                  <div className="upi-apps" role="group" aria-label="Pay with a UPI app">
                    {upiApps.map((app) => (
                      <button
                        key={app}
                        type="button"
                        className={`chip ${payment.upiApp === app ? 'is-on' : ''}`}
                        aria-pressed={payment.upiApp === app}
                        onClick={() => set({ upiApp: payment.upiApp === app ? null : app, upiId: '' })}
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                  <p className="or">or enter your UPI ID</p>
                  <div className="field">
                    <label htmlFor="upi-id" className="sr-only">
                      UPI ID
                    </label>
                    <input
                      id="upi-id"
                      className="input mono"
                      placeholder="yourname@okbank"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={payment.upiId}
                      onChange={(e) => set({ upiId: e.target.value, upiApp: null })}
                      onBlur={() => setUpiTouched(true)}
                      aria-invalid={upiTouched && upiError ? true : undefined}
                      aria-describedby="upi-msg"
                    />
                    {upiTouched && upiError && payment.upiApp === null ? (
                      <p id="upi-msg" className="field-error">{upiError}</p>
                    ) : (
                      <p id="upi-msg" className="field-hint">
                        Tip: <span className="mono">fail@upi</span> simulates a failed payment.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {open && m.id === 'card' && (
                <div className="pay-body">
                  <CardForm card={payment.card} onChange={(card) => set({ card })} />
                </div>
              )}

              {open && m.id === 'netbanking' && (
                <div className="pay-body">
                  <div className="bank-grid" role="group" aria-label="Popular banks">
                    {popularBanks.map((b) => (
                      <button
                        key={b}
                        type="button"
                        className={`bank ${payment.bank === b ? 'is-on' : ''}`}
                        aria-pressed={payment.bank === b}
                        onClick={() => set({ bank: b })}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  <div className="field">
                    <label htmlFor="bank-all">Other banks</label>
                    <select
                      id="bank-all"
                      className="input"
                      value={payment.bank}
                      onChange={(e) => set({ bank: e.target.value })}
                    >
                      <option value="">Select your bank</option>
                      {allBanks.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {open && m.id === 'cod' && (
                <div className="pay-body">
                  <p className="field-hint">
                    Pay {formatINR(payable)} in cash or UPI when your order arrives. Please keep change handy.
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </fieldset>
    </section>
  )
}
