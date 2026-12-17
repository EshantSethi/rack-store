export type BagLine = { productId: string; variant: string; qty: number }

export type BagState = {
  lines: BagLine[]
  couponCode: string | null
}

export type BagAction =
  | { type: 'add'; productId: string; variant: string }
  | { type: 'setQty'; productId: string; variant: string; qty: number }
  | { type: 'remove'; productId: string; variant: string }
  | { type: 'changeVariant'; productId: string; from: string; to: string }
  | { type: 'applyCoupon'; code: string }
  | { type: 'removeCoupon' }
  | { type: 'clear' }

export const MAX_QTY = 5

const same = (l: BagLine, productId: string, variant: string) =>
  l.productId === productId && l.variant === variant

export function bagReducer(state: BagState, action: BagAction): BagState {
  switch (action.type) {
    case 'add': {
      const existing = state.lines.find((l) => same(l, action.productId, action.variant))
      if (existing) {
        return {
          ...state,
          lines: state.lines.map((l) =>
            l === existing ? { ...l, qty: Math.min(l.qty + 1, MAX_QTY) } : l,
          ),
        }
      }
      return { ...state, lines: [...state.lines, { productId: action.productId, variant: action.variant, qty: 1 }] }
    }
    case 'setQty': {
      const qty = Math.max(1, Math.min(action.qty, MAX_QTY))
      return {
        ...state,
        lines: state.lines.map((l) => (same(l, action.productId, action.variant) ? { ...l, qty } : l)),
      }
    }
    case 'remove':
      return { ...state, lines: state.lines.filter((l) => !same(l, action.productId, action.variant)) }
    case 'changeVariant': {
      if (action.from === action.to) return state
      const moving = state.lines.find((l) => same(l, action.productId, action.from))
      if (!moving) return state
      const target = state.lines.find((l) => same(l, action.productId, action.to))
      if (target) {
        // already have this size in the bag, so merge the two lines
        return {
          ...state,
          lines: state.lines
            .filter((l) => l !== moving)
            .map((l) => (l === target ? { ...l, qty: Math.min(l.qty + moving.qty, MAX_QTY) } : l)),
        }
      }
      return { ...state, lines: state.lines.map((l) => (l === moving ? { ...l, variant: action.to } : l)) }
    }
    case 'applyCoupon':
      return { ...state, couponCode: action.code }
    case 'removeCoupon':
      return { ...state, couponCode: null }
    case 'clear':
      return { lines: [], couponCode: null }
  }
}
