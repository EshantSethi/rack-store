export type CardBrand = 'visa' | 'mastercard' | 'rupay' | null

export function digitsOnly(s: string) {
  return s.replace(/\D/g, '')
}

export function formatCardNumber(input: string) {
  return digitsOnly(input)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function detectBrand(input: string): CardBrand {
  const n = digitsOnly(input)
  if (/^4/.test(n)) return 'visa'
  const first2 = Number(n.slice(0, 2))
  const first4 = Number(n.slice(0, 4))
  if ((first2 >= 51 && first2 <= 55) || (n.length >= 4 && first4 >= 2221 && first4 <= 2720)) return 'mastercard'
  if (/^(60|65|81|82|508)/.test(n)) return 'rupay'
  return null
}

// standard Luhn checksum
export function passesLuhn(num: string) {
  const n = digitsOnly(num)
  let sum = 0
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return n.length > 0 && sum % 10 === 0
}

export function formatExpiry(input: string) {
  const d = digitsOnly(input).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export type CardFields = { number: string; expiry: string; cvv: string; name: string }
export type CardErrors = Partial<Record<keyof CardFields, string>>

export function validateCard(card: CardFields, now = new Date()): CardErrors {
  const errors: CardErrors = {}
  const num = digitsOnly(card.number)

  if (num.length === 0) errors.number = 'Enter your card number'
  else if (num.length < 16) errors.number = 'Card number should be 16 digits'
  else if (!detectBrand(num)) errors.number = 'We accept Visa, Mastercard and RuPay'
  else if (!passesLuhn(num)) errors.number = "This card number doesn't look right"

  const m = card.expiry.match(/^(\d{2})\/(\d{2})$/)
  if (!card.expiry) errors.expiry = 'Enter expiry'
  else if (!m) errors.expiry = 'Use MM/YY'
  else {
    const month = Number(m[1])
    const year = 2000 + Number(m[2])
    if (month < 1 || month > 12) errors.expiry = 'Month should be 01–12'
    else {
      // card works till the last day of the expiry month
      const endOfMonth = new Date(year, month, 0, 23, 59, 59)
      if (endOfMonth < now) errors.expiry = 'This card has expired'
    }
  }

  if (!card.cvv) errors.cvv = 'Enter CVV'
  else if (!/^\d{3}$/.test(card.cvv)) errors.cvv = 'CVV is 3 digits'

  if (!card.name.trim()) errors.name = 'Enter the name on card'
  else if (!/^[a-zA-Z .]{2,}$/.test(card.name.trim())) errors.name = 'Only letters and spaces'

  return errors
}

export const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/

export function validateUpiId(id: string) {
  if (!id.trim()) return 'Enter your UPI ID'
  if (!UPI_PATTERN.test(id.trim())) return 'UPI ID looks like name@bank'
  return null
}

export type PayMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export type PaymentState = {
  method: PayMethod | null
  upiApp: string | null
  upiId: string
  card: CardFields
  bank: string
}

export const emptyPayment: PaymentState = {
  method: null,
  upiApp: null,
  upiId: '',
  card: { number: '', expiry: '', cvv: '', name: '' },
  bank: '',
}

export function isPaymentReady(p: PaymentState, codAllowed: boolean) {
  switch (p.method) {
    case 'upi':
      return p.upiApp !== null || validateUpiId(p.upiId) === null
    case 'card':
      return Object.keys(validateCard(p.card)).length === 0
    case 'netbanking':
      return p.bank !== ''
    case 'cod':
      return codAllowed
    default:
      return false
  }
}

export function describePayment(p: PaymentState) {
  switch (p.method) {
    case 'upi':
      return p.upiApp ? `UPI · ${p.upiApp}` : `UPI · ${p.upiId.trim()}`
    case 'card': {
      const brand = detectBrand(p.card.number)
      const name = brand === 'rupay' ? 'RuPay' : brand === 'visa' ? 'Visa' : 'Mastercard'
      return `${name} card ending ${digitsOnly(p.card.number).slice(-4)}`
    }
    case 'netbanking':
      return `Net banking · ${p.bank}`
    case 'cod':
      return 'Cash on delivery'
    default:
      return ''
  }
}
