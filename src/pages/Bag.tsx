import { Link, useNavigate } from 'react-router-dom'
import { useBag } from '../state/BagContext'
import QtyStepper from '../components/QtyStepper'
import PriceBreakdown from '../components/PriceBreakdown'
import { formatINR } from '../lib/format'
import { FREE_DELIVERY_AT } from '../lib/pricing'
import './Bag.css'

export default function Bag() {
  const { items, totals, coupon, couponNotice, dismissCouponNotice, dispatch } = useBag()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="bag-empty">
          <div className="bag-empty-hanger" aria-hidden="true">
            <svg viewBox="0 0 120 70" width="140" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
              <path d="M60 22c0-6 4-10 9-10s9 4 9 9c0 6-7 8-18 14L8 60h104L60 35" />
            </svg>
          </div>
          <h1 className="page-title">Your bag is empty.</h1>
          <p>Just an empty hanger in here. Go find something good before someone else does.</p>
          <Link to="/" className="btn btn-acid">
            Start shopping
          </Link>
        </div>
      </div>
    )
  }

  const progress = Math.min(100, ((FREE_DELIVERY_AT - totals.amountForFreeDelivery) / FREE_DELIVERY_AT) * 100)

  return (
    <div className="page">
      <h1 className="page-title">Your bag</h1>

      <div className="bag-layout">
        <section aria-label="Items in your bag">
          <div className="delivery-nudge" role="status">
            {totals.amountForFreeDelivery > 0 ? (
              <p>
                Add <strong className="mono">{formatINR(totals.amountForFreeDelivery)}</strong> more for free delivery
              </p>
            ) : (
              <p>You've unlocked free delivery 🎉</p>
            )}
            <div className="nudge-bar" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ul className="bag-items">
            {items.map((item) => {
              const { product } = item
              return (
                <li key={`${item.productId}-${item.variant}`} className="bag-item">
                  <img src={product.image} alt="" className="bag-item-img" />
                  <div className="bag-item-info">
                    <p className="bag-item-brand">{product.brand}</p>
                    <h2 className="bag-item-name">{product.name}</h2>

                    <div className="bag-item-controls">
                      <label className="variant-select">
                        <span>{product.variantLabel}</span>
                        <select
                          value={item.variant}
                          onChange={(e) =>
                            dispatch({ type: 'changeVariant', productId: product.id, from: item.variant, to: e.target.value })
                          }
                        >
                          {product.variants.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </label>
                      <QtyStepper
                        qty={item.qty}
                        label={product.name}
                        onChange={(qty) => dispatch({ type: 'setQty', productId: product.id, variant: item.variant, qty })}
                      />
                    </div>

                    <div className="bag-item-bottom">
                      <p className="bag-item-price">
                        <span className="mono">{formatINR(product.price * item.qty)}</span>
                        <s className="mono">{formatINR(product.mrp * item.qty)}</s>
                      </p>
                      <button
                        className="link-btn"
                        onClick={() => dispatch({ type: 'remove', productId: product.id, variant: item.variant })}
                        aria-label={`Remove ${product.name} (${item.variant})`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>

        <aside className="bag-summary">
          {couponNotice && (
            <div className="notice" role="alert">
              <p>{couponNotice}</p>
              <button className="link-btn" onClick={dismissCouponNotice}>
                OK
              </button>
            </div>
          )}

          <div className="coupon-row">
            {coupon ? (
              <>
                <div>
                  <p className="coupon-applied mono">{coupon.code}</p>
                  <p className="coupon-saved">You save {formatINR(totals.couponDiscount)} with this coupon</p>
                </div>
                <button className="link-btn" onClick={() => dispatch({ type: 'removeCoupon' })}>
                  Remove
                </button>
              </>
            ) : (
              <>
                <p>
                  <strong>Have a coupon?</strong>
                  <br />
                  <span className="muted">See what you can unlock</span>
                </p>
                <Link to="/coupons" className="btn btn-ghost">
                  Apply coupon
                </Link>
              </>
            )}
          </div>
          {coupon && (
            <Link to="/coupons" className="change-coupon">
              Try a different coupon
            </Link>
          )}

          <div className="summary-box">
            <h2 className="summary-title">Price details</h2>
            <PriceBreakdown totals={totals} couponCode={coupon?.code} />
            {totals.savings > 0 && (
              <p className="savings">
                You're saving <strong className="mono">{formatINR(totals.savings)}</strong> on this order
              </p>
            )}
          </div>

          <div className="checkout-bar">
            <div className="checkout-bar-total">
              <span className="mono">{formatINR(totals.payable)}</span>
              <span className="muted">to pay</span>
            </div>
            <button className="btn btn-acid" onClick={() => navigate('/checkout')}>
              Checkout →
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
