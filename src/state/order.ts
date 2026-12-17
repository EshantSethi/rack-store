import type { Totals } from '../lib/pricing'

export type PlacedOrder = {
  id: string
  placedAt: string
  deliverBy: string
  method: string
  couponCode: string | null
  totals: Totals
  items: { name: string; brand: string; variant: string; qty: number; price: number; image: string }[]
  address: { name: string; line: string; city: string; pincode: string }
}

const KEY = 'rack.lastOrder'

export function saveOrder(order: PlacedOrder) {
  localStorage.setItem(KEY, JSON.stringify(order))
}

export function loadOrder(): PlacedOrder | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as PlacedOrder) : null
  } catch {
    return null
  }
}

export function makeOrderId() {
  // RK + date + 4 random chars, e.g. RK1217-X7Q2
  const d = new Date()
  const stamp = `${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `RK${stamp}-${rand}`
}
