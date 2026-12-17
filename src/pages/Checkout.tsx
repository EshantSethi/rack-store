import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useBag } from '../state/BagContext'
import { savedAddresses, type Address } from '../data/addresses'
import { COD_LIMIT } from '../lib/pricing'
import { formatINR } from '../lib/format'
import { describePayment, emptyPayment, isPaymentReady, type PaymentState } from '../lib/payment'
import { makeOrderId, saveOrder } from '../state/order'
import AddressSection from '../components/checkout/AddressSection'
import PaymentSection from '../components/checkout/PaymentSection'
import PriceBreakdown from '../components/PriceBreakdown'
import './Checkout.css'

type Status = 'idle' | 'processing' | 'failed'

export default function Checkout() {
  const { items, totals, coupon } = useBag()
  const navigate = useNavigate()
  const [addresses, setAddresses] = useState<Address[]>(savedAddresses)
  const [addressId, setAddressId] = useState(savedAddresses[0].id)
  const [payment, setPayment] = useState<PaymentState>(emptyPayment)
  const [status, setStatus] = useState<Status>('idle')
  // a ref, not state, so a fast double tap can't slip through before re-render
  const paying = useRef(false)

  if (items.length === 0 && status !== 'processing') {
    return <Navigate to="/bag" replace />
  }

  const ready = isPaymentReady(payment, totals.payable < COD_LIMIT)
  const processing = status === 'processing'

  function pay() {
    if (!ready || paying.current) return
    paying.current = true
    setStatus('processing')

    // fake gateway round-trip
    setTimeout(() => {
      paying.current = false
      if (payment.method === 'upi' && payment.upiId.trim().toLowerCase() === 'fail@upi') {
        setStatus('failed')
        return
      }
      const address = addresses.find((a) => a.id === addressId)!
      const now = new Date()
      const deliverBy = new Date(now)
      deliverBy.setDate(now.getDate() + 4)

      saveOrder({
        id: makeOrderId(),
        placedAt: now.toISOString(),
        deliverBy: deliverBy.toISOString(),
        method: describePayment(payment),
        couponCode: coupon?.code ?? null,
        totals,
        items: items.map((i) => ({
          name: i.product.name,
          brand: i.product.brand,
          variant: i.variant,
          qty: i.qty,
          price: i.product.price,
          image: i.product.image,
        })),
        address: { name: address.name, line: address.line, city: address.city, pincode: address.pincode },
      })
      navigate('/success', { replace: true })
    }, 2000)
  }

  const payLabel = processing ? 'Processing…' : `Pay ${formatINR(totals.payable)}`

  return (
    <div className="page">
      <Link to="/bag" className="back-link">
        ← Back to bag
      </Link>
      <h1 className="page-title">Checkout</h1>

      <div className="co-layout">
        <div className="co-main">
          <AddressSection
            addresses={addresses}
            selectedId={addressId}
            onSelect={setAddressId}
            onAdd={(a) => setAddresses((list) => [...list, a])}
          />

          {status === 'failed' && (
            <div className="pay-failed" role="alert">
              <strong>Payment failed.</strong>
              <p>
                Your UPI app declined the request. No money was taken. Try again, or pick another method.
              </p>
              <button className="btn" onClick={() => { setStatus('idle'); pay() }}>
                Retry {formatINR(totals.payable)}
              </button>
            </div>
          )}

          <PaymentSection
            payment={payment}
            onChange={(p) => {
              setPayment(p)
              if (status === 'failed') setStatus('idle')
            }}
            payable={totals.payable}
            disabled={processing}
          />
        </div>

        <aside className="co-summary" aria-labelledby="summary-h">
          <div className="summary-box">
            <h2 id="summary-h" className="summary-title">
              Order summary
            </h2>
            <ul className="co-items">
              {items.map((i) => (
                <li key={`${i.productId}-${i.variant}`}>
                  <img src={i.product.image} alt="" />
                  <span className="co-item-name">
                    {i.product.name}
                    <span className="muted">
                      {i.variant} · Qty {i.qty}
                    </span>
                  </span>
                  <span className="mono">{formatINR(i.product.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <PriceBreakdown totals={totals} couponCode={coupon?.code} compact />
          </div>

          <div className="pay-bar">
            <div className="pay-bar-total">
              <span className="mono">{formatINR(totals.payable)}</span>
              <span className="muted">
                {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
                {totals.savings > 0 && ` · saved ${formatINR(totals.savings)}`}
              </span>
            </div>
            <button
              className={`btn btn-acid pay-btn ${processing ? 'is-processing' : ''}`}
              onClick={pay}
              disabled={!ready || processing}
              aria-busy={processing}
            >
              {processing && <span className="spinner" aria-hidden="true" />}
              {payLabel}
            </button>
          </div>
          {!ready && !processing && (
            <p className="pay-why muted">
              {payment.method === null ? 'Choose a payment method to continue.' : 'Finish the payment details to continue.'}
            </p>
          )}
        </aside>
      </div>

      {processing && (
        <div className="processing-overlay" role="status" aria-live="assertive">
          <div className="processing-card">
            <span className="spinner big" aria-hidden="true" />
            <p>Confirming your payment…</p>
            <p className="muted">Please don't close or refresh this page.</p>
          </div>
        </div>
      )}
    </div>
  )
}
