import { describe, expect, it } from 'vitest'
import { calculateTotals, checkCoupon, couponDiscount, bestCoupon } from './pricing'
import { coupons, type Coupon } from '../data/coupons'

const now = new Date('2026-12-17T12:00:00')
const get = (code: string) => coupons.find((c) => c.code === code)!

describe('calculateTotals', () => {
  it('adds up mrp, discount and delivery', () => {
    const t = calculateTotals([{ price: 549, mrp: 999, qty: 1 }], null, now)
    expect(t.totalMrp).toBe(999)
    expect(t.productDiscount).toBe(450)
    expect(t.delivery).toBe(49)
    expect(t.payable).toBe(598)
    expect(t.amountForFreeDelivery).toBe(450)
  })

  it('gives free delivery at exactly 999', () => {
    const t = calculateTotals([{ price: 999, mrp: 1500, qty: 1 }], null, now)
    expect(t.delivery).toBe(0)
    expect(t.amountForFreeDelivery).toBe(0)
  })

  it('charges delivery again if the coupon takes the bag under 999', () => {
    // 1099 - 100 = 999 -> still free; 1049 - 100 = 949 -> not free
    expect(calculateTotals([{ price: 1099, mrp: 1500, qty: 1 }], get('WELCOME100'), now).delivery).toBe(0)
    const t = calculateTotals([{ price: 1049, mrp: 1500, qty: 1 }], get('WELCOME100'), now)
    expect(t.delivery).toBe(49)
    expect(t.payable).toBe(1049 - 100 + 49)
  })

  it('ignores a coupon the bag no longer qualifies for', () => {
    const t = calculateTotals([{ price: 500, mrp: 900, qty: 1 }], get('FLAT200'), now)
    expect(t.couponDiscount).toBe(0)
  })

  it('empty bag costs nothing', () => {
    const t = calculateTotals([], null, now)
    expect(t.payable).toBe(0)
    expect(t.delivery).toBe(0)
  })
})

describe('coupons', () => {
  it('caps percentage coupons', () => {
    expect(couponDiscount(get('FIRSTRACK'), 1000)).toBe(150)
    expect(couponDiscount(get('FIRSTRACK'), 5000)).toBe(300)
  })

  it('never discounts more than the subtotal', () => {
    const silly: Coupon = { ...get('WELCOME100'), type: 'flat', amount: 5000 } as Coupon
    expect(couponDiscount(silly, 800)).toBe(800)
  })

  it('tells you how much more to add', () => {
    const res = checkCoupon(get('FLAT200'), 1259, now)
    expect(res).toEqual({ ok: false, kind: 'min-order', reason: 'Add ₹240 more to unlock' })
  })

  it('rejects expired coupons', () => {
    const res = checkCoupon(get('DIWALI25'), 4000, now)
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.kind).toBe('expired')
  })

  it('coupon still works on its last day', () => {
    const lastDay = new Date('2027-03-31T22:00:00')
    expect(checkCoupon(get('WELCOME100'), 1000, lastDay).ok).toBe(true)
  })

  it('picks the best offer', () => {
    expect(bestCoupon(coupons, 1000, now)).toBe('FIRSTRACK') // 150 > 100
    expect(bestCoupon(coupons, 4000, now)).toBe('THRIFT500') // 500 > 300 > 200
    expect(bestCoupon(coupons, 300, now)).toBe(null)
  })
})
