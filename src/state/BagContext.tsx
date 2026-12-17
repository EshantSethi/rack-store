import { createContext, useContext, useEffect, useMemo, useReducer, useState, type Dispatch, type ReactNode } from 'react'
import { products, type Product } from '../data/products'
import { coupons, type Coupon } from '../data/coupons'
import { calculateTotals, checkCoupon, type Totals } from '../lib/pricing'
import { bagReducer, type BagAction, type BagLine, type BagState } from './bagReducer'

const STORAGE_KEY = 'rack.bag.v1'

function loadBag(): BagState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { lines: [], couponCode: null }
    const saved = JSON.parse(raw) as BagState
    // drop anything that doesn't exist anymore (old product ids etc.)
    const lines = (saved.lines ?? []).filter((l) => products.some((p) => p.id === l.productId))
    return { lines, couponCode: saved.couponCode ?? null }
  } catch {
    return { lines: [], couponCode: null }
  }
}

export type BagItem = BagLine & { product: Product }

type BagContextValue = {
  items: BagItem[]
  coupon: Coupon | null
  totals: Totals
  couponNotice: string | null
  dismissCouponNotice: () => void
  dispatch: Dispatch<BagAction>
}

const BagContext = createContext<BagContextValue | null>(null)

export function BagProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bagReducer, undefined, loadBag)
  const [couponNotice, setCouponNotice] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const items = useMemo(
    () =>
      state.lines.map((l) => ({ ...l, product: products.find((p) => p.id === l.productId)! })),
    [state.lines],
  )
  const coupon = coupons.find((c) => c.code === state.couponCode) ?? null
  const totals = calculateTotals(
    items.map((i) => ({ price: i.product.price, mrp: i.product.mrp, qty: i.qty })),
    coupon,
  )

  // if the bag shrinks below the coupon's minimum, take the coupon off and say why
  useEffect(() => {
    if (!coupon) return
    if (totals.itemCount === 0) {
      dispatch({ type: 'removeCoupon' })
      return
    }
    const check = checkCoupon(coupon, totals.subtotal)
    if (!check.ok) {
      dispatch({ type: 'removeCoupon' })
      setCouponNotice(`${coupon.code} was removed. ${check.reason}.`)
    }
  }, [coupon, totals.subtotal, totals.itemCount])

  const value: BagContextValue = {
    items,
    coupon,
    totals,
    couponNotice,
    dismissCouponNotice: () => setCouponNotice(null),
    dispatch,
  }
  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag must be used inside BagProvider')
  return ctx
}
