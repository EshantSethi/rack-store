export type Coupon = {
  code: string
  title: string
  description: string
  minOrder: number
  expiresOn: string // yyyy-mm-dd, valid through the end of that day
} & (
  | { type: 'flat'; amount: number }
  | { type: 'percent'; percent: number; maxDiscount: number }
)

export const coupons: Coupon[] = [
  {
    code: 'WELCOME100',
    title: '₹100 off your first haul',
    description: 'Flat ₹100 off. No strings, just a small hello.',
    type: 'flat', amount: 100,
    minOrder: 499, expiresOn: '2027-03-31',
  },
  {
    code: 'FIRSTRACK',
    title: '15% off, up to ₹300',
    description: '15% off the bag value. Maximum discount ₹300.',
    type: 'percent', percent: 15, maxDiscount: 300,
    minOrder: 799, expiresOn: '2027-03-31',
  },
  {
    code: 'FLAT200',
    title: 'Flat ₹200 off',
    description: '₹200 off when your bag crosses ₹1,499.',
    type: 'flat', amount: 200,
    minOrder: 1499, expiresOn: '2027-02-28',
  },
  {
    code: 'THRIFT500',
    title: 'Flat ₹500 off big bags',
    description: 'Going all in? Take ₹500 off orders above ₹3,999.',
    type: 'flat', amount: 500,
    minOrder: 3999, expiresOn: '2027-01-31',
  },
  {
    code: 'BIGHAUL',
    title: '20% off, up to ₹1,000',
    description: '20% off the bag value. Maximum discount ₹1,000.',
    type: 'percent', percent: 20, maxDiscount: 1000,
    minOrder: 5999, expiresOn: '2027-03-31',
  },
  {
    code: 'DIWALI25',
    title: '25% off, up to ₹750',
    description: 'Festive sale coupon. 25% off, maximum discount ₹750.',
    type: 'percent', percent: 25, maxDiscount: 750,
    minOrder: 1999, expiresOn: '2026-11-15',
  },
]
