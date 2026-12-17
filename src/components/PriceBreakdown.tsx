import type { Totals } from '../lib/pricing'
import { formatINR } from '../lib/format'
import './PriceBreakdown.css'

type Props = {
  totals: Totals
  couponCode?: string | null
  compact?: boolean
  totalLabel?: string
}

export default function PriceBreakdown({ totals, couponCode, compact, totalLabel = 'Amount payable' }: Props) {
  return (
    <dl className={`breakdown ${compact ? 'is-compact' : ''}`}>
      <div>
        <dt>Total MRP ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})</dt>
        <dd className="mono">{formatINR(totals.totalMrp)}</dd>
      </div>
      <div>
        <dt>Discount on MRP</dt>
        <dd className="mono good">−{formatINR(totals.productDiscount)}</dd>
      </div>
      <div>
        <dt>Coupon{couponCode ? ` (${couponCode})` : ''}</dt>
        <dd className={`mono ${totals.couponDiscount > 0 ? 'good' : ''}`}>
          {totals.couponDiscount > 0 ? `−${formatINR(totals.couponDiscount)}` : '—'}
        </dd>
      </div>
      <div>
        <dt>Delivery</dt>
        <dd className="mono">
          {totals.delivery === 0 ? (
            <>
              <s className="muted">{formatINR(49)}</s> <span className="good">FREE</span>
            </>
          ) : (
            formatINR(totals.delivery)
          )}
        </dd>
      </div>
      <div className="breakdown-total">
        <dt>{totalLabel}</dt>
        <dd className="mono">{formatINR(totals.payable)}</dd>
      </div>
    </dl>
  )
}
