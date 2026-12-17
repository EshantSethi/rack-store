import { Link, useNavigate } from 'react-router-dom'
import { useBag } from '../state/BagContext'
import { loadOrder } from '../state/order'
import { formatDate, formatDateTime, formatINR } from '../lib/format'
import PriceBreakdown from '../components/PriceBreakdown'
import './Success.css'

export default function Success() {
  const { dispatch } = useBag()
  const navigate = useNavigate()
  const order = loadOrder()

  if (!order) {
    return (
      <div className="page">
        <h1 className="page-title">No recent order.</h1>
        <Link to="/" className="btn">
          Go to the shop
        </Link>
      </div>
    )
  }

  function continueShopping() {
    dispatch({ type: 'clear' })
    navigate('/', { replace: true })
  }

  return (
    <div className="page success-page">
      <div className="success-hero">
        <svg className="tick" viewBox="0 0 80 80" width="88" height="88" aria-hidden="true">
          <circle cx="40" cy="40" r="36" />
          <path d="M24 41l11 11 21-23" />
        </svg>
        <h1 className="page-title">Order placed!</h1>
        <p className="success-sub">
          Thanks, {order.address.name.split(' ')[0]}. We're packing your pieces now.
        </p>
        <span className="stamp mono" aria-hidden="true">PAID</span>
      </div>

      <div className="receipt">
        <dl className="receipt-meta">
          <div>
            <dt>Order ID</dt>
            <dd className="mono">{order.id}</dd>
          </div>
          <div>
            <dt>Amount paid</dt>
            <dd className="mono">{formatINR(order.totals.payable)}</dd>
          </div>
          <div>
            <dt>Payment method</dt>
            <dd>{order.method}</dd>
          </div>
          <div>
            <dt>Date &amp; time</dt>
            <dd>{formatDateTime(new Date(order.placedAt))}</dd>
          </div>
          <div className="deliver-by">
            <dt>Estimated delivery</dt>
            <dd>By {formatDate(new Date(order.deliverBy))}</dd>
          </div>
          <div>
            <dt>Delivering to</dt>
            <dd>
              {order.address.line}, {order.address.city} – {order.address.pincode}
            </dd>
          </div>
        </dl>

        <h2 className="receipt-h">Items</h2>
        <ul className="receipt-items">
          {order.items.map((i) => (
            <li key={`${i.name}-${i.variant}`}>
              <img src={i.image} alt="" />
              <span>
                {i.name}
                <span className="muted">
                  {i.brand} · {i.variant} · Qty {i.qty}
                </span>
              </span>
              <span className="mono">{formatINR(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <PriceBreakdown totals={order.totals} couponCode={order.couponCode} compact totalLabel="Amount paid" />
      </div>

      <button className="btn btn-acid success-cta" onClick={continueShopping}>
        Continue shopping
      </button>
    </div>
  )
}
