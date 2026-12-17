import type { Coupon } from '../data/coupons'
import { formatDate, formatINR } from './format'

export const FREE_DELIVERY_AT = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000

export type PricedLine = { price: number; mrp: number; qty: number }

export type CouponCheck =
  | { ok: true; discount: number }
  | { ok: false; reason: string; kind: 'expired' | 'min-order' }

export function isExpired(coupon: Coupon, now = new Date()) {
  // coupon is valid for the whole of its last day
  const end = new Date(coupon.expiresOn + 'T23:59:59')
  return now > end
}

export function couponDiscount(coupon: Coupon, subtotal: number) {
  const raw =
    coupon.type === 'flat'
      ? coupon.amount
      : Math.min(Math.floor((subtotal * coupon.percent) / 100), coupon.maxDiscount)
  // never discount more than the bag is worth
  return Math.min(raw, subtotal)
}

export function checkCoupon(coupon: Coupon, subtotal: number, now = new Date()): CouponCheck {
  if (isExpired(coupon, now)) {
    return { ok: false, kind: 'expired', reason: `Expired on ${formatDate(new Date(coupon.expiresOn))}` }
  }
  if (subtotal < coupon.minOrder) {
    return { ok: false, kind: 'min-order', reason: `Add ${formatINR(coupon.minOrder - subtotal)} more to unlock` }
  }
  return { ok: true, discount: couponDiscount(coupon, subtotal) }
}

export type Totals = {
  itemCount: number
  totalMrp: number
  subtotal: number // what the items cost after the product discount
  productDiscount: number
  couponDiscount: number
  delivery: number
  payable: number
  amountForFreeDelivery: number // 0 when already free
  savings: number
}

export function calculateTotals(lines: PricedLine[], coupon: Coupon | null, now = new Date()): Totals {
  let itemCount = 0
  let totalMrp = 0
  let subtotal = 0
  for (const l of lines) {
    itemCount += l.qty
    totalMrp += l.mrp * l.qty
    subtotal += l.price * l.qty
  }

  let couponOff = 0
  if (coupon) {
    const check = checkCoupon(coupon, subtotal, now)
    if (check.ok) couponOff = check.discount
  }

  // free delivery is decided on what the customer actually pays for the items,
  // i.e. after the coupon. Otherwise a coupon could push you under ₹999 and still ship free.
  const afterCoupon = subtotal - couponOff
  const isFree = itemCount === 0 || afterCoupon >= FREE_DELIVERY_AT
  const delivery = isFree ? 0 : DELIVERY_FEE

  return {
    itemCount,
    totalMrp,
    subtotal,
    productDiscount: totalMrp - subtotal,
    couponDiscount: couponOff,
    delivery,
    payable: afterCoupon + delivery,
    amountForFreeDelivery: isFree ? 0 : FREE_DELIVERY_AT - afterCoupon,
    savings: totalMrp - subtotal + couponOff,
  }
}

// the coupon that saves the most right now, used for the "best offer" tag
export function bestCoupon(list: Coupon[], subtotal: number, now = new Date()) {
  let best: { code: string; discount: number } | null = null
  for (const c of list) {
    const res = checkCoupon(c, subtotal, now)
    if (res.ok && (!best || res.discount > best.discount)) best = { code: c.code, discount: res.discount }
  }
  return best?.code ?? null
}
