import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { coupons, type Coupon } from '../data/coupons'
import { bestCoupon, checkCoupon } from '../lib/pricing'
import { formatDate, formatINR } from '../lib/format'
import { useBag } from '../state/BagContext'
import './Coupons.css'

export default function Coupons() {
  const { totals, coupon: applied, dispatch } = useBag()
  const navigate = useNavigate()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const subtotal = totals.subtotal
  const best = bestCoupon(coupons, subtotal)

  const checked = coupons.map((c) => ({ coupon: c, result: checkCoupon(c, subtotal) }))
  const available = checked
    .filter((x) => x.result.ok)
    .sort((a, b) => (b.result.ok ? b.result.discount : 0) - (a.result.ok ? a.result.discount : 0))
  const unavailable = checked.filter((x) => !x.result.ok)

  function apply(c: Coupon) {
    dispatch({ type: 'applyCoupon', code: c.code })
    navigate('/bag')
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const entered = code.trim().toUpperCase()

    if (!entered) return setError('Enter a coupon code.')
    if (!/^[A-Z0-9]+$/.test(entered)) return setError('Coupon codes only have letters and numbers.')

    const found = coupons.find((c) => c.code === entered)
    if (!found) return setError(`"${entered}" isn't a valid code. Check the spelling?`)
    if (applied?.code === entered) return setError(`${entered} is already applied to your bag.`)

    const res = checkCoupon(found, subtotal)
    if (!res.ok) {
      return setError(
        res.kind === 'expired'
          ? `${entered} has expired. ${res.reason}.`
          : `${entered} needs a bag of ${formatINR(found.minOrder)}. ${res.reason}.`,
      )
    }
    apply(found)
  }

  return (
    <div className="page coupons-page">
      <Link to="/bag" className="back-link">
        ← Back to bag
      </Link>
      <h1 className="page-title">Coupons</h1>
      <p className="coupons-sub">
        Bag value <strong className="mono">{formatINR(subtotal)}</strong>. One coupon per order.
      </p>

      {totals.itemCount === 0 && (
        <p className="coupons-empty">
          Your bag is empty, so nothing can be applied yet. <Link to="/">Add something first</Link>.
        </p>
      )}

      <form className="code-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="coupon-code">Have a code?</label>
          <div className="code-row">
            <input
              id="coupon-code"
              className="input mono"
              value={code}
              onChange={(e) => {
                setCode(e.target.value)
                setError(null)
              }}
              placeholder="e.g. FLAT200"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'coupon-error' : undefined}
            />
            <button type="submit" className="btn">
              Apply
            </button>
          </div>
          {error && (
            <p id="coupon-error" className="field-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </form>

      <section aria-labelledby="available-h">
        <h2 id="available-h" className="coupons-h">
          Available <span className="mono">({available.length})</span>
        </h2>
        {available.length === 0 ? (
          <p className="muted">Nothing unlocked yet. Add a bit more to your bag and check back.</p>
        ) : (
          <ul className="coupon-list">
            {available.map(({ coupon, result }) => (
              <CouponCard
                key={coupon.code}
                coupon={coupon}
                isBest={coupon.code === best}
                isApplied={coupon.code === applied?.code}
                saving={result.ok ? result.discount : 0}
                onApply={() => apply(coupon)}
              />
            ))}
          </ul>
        )}
      </section>

      {unavailable.length > 0 && (
        <section aria-labelledby="unavailable-h">
          <h2 id="unavailable-h" className="coupons-h">
            Unavailable <span className="mono">({unavailable.length})</span>
          </h2>
          <ul className="coupon-list">
            {unavailable.map(({ coupon, result }) => (
              <CouponCard key={coupon.code} coupon={coupon} reason={result.ok ? undefined : result.reason} />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

type CardProps = {
  coupon: Coupon
  isBest?: boolean
  isApplied?: boolean
  saving?: number
  reason?: string
  onApply?: () => void
}

function CouponCard({ coupon, isBest, isApplied, saving, reason, onApply }: CardProps) {
  const disabled = Boolean(reason)
  return (
    <li className={`ticket ${disabled ? 'is-disabled' : ''} ${isBest ? 'is-best' : ''}`}>
      {isBest && <span className="best-tag">Best offer</span>}
      <div className="ticket-main">
        <p className="ticket-code mono">{coupon.code}</p>
        <h3 className="ticket-title">{coupon.title}</h3>
        <p className="ticket-desc">{coupon.description}</p>
        {saving ? <p className="ticket-save">You save {formatINR(saving)}</p> : null}
        {reason && <p className="ticket-reason">{reason}</p>}
        <details className="ticket-terms">
          <summary>Terms</summary>
          <ul>
            <li>Minimum bag value {formatINR(coupon.minOrder)} (after product discounts).</li>
            {coupon.type === 'percent' && <li>Maximum discount {formatINR(coupon.maxDiscount)}.</li>}
            <li>Valid till {formatDate(new Date(coupon.expiresOn))}.</li>
            <li>Can't be combined with other coupons.</li>
          </ul>
        </details>
      </div>
      <div className="ticket-side">
        {isApplied ? (
          <span className="applied-label">Applied</span>
        ) : (
          <button className="btn btn-acid" disabled={disabled} onClick={onApply} aria-label={`Apply ${coupon.code}`}>
            Apply
          </button>
        )}
      </div>
    </li>
  )
}
