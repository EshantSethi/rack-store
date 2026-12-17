# RACK — secondhand & deadstock

A small online store for pre-loved streetwear, built for the Quickeee engineering assignment.
It covers the last five screens before "order placed": **listing → bag → coupons → checkout → success**.

**Live:** https://rack-store1.netlify.app
**Write-up:** [THOUGHT_PROCESS.md](./THOUGHT_PROCESS.md)

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # pricing + payment rules
npm run build
```

Node 20+.

## Stack

- **React + TypeScript + Vite.** Fast to set up, with no server needed since the backend is mocked.
- **React Router** for the five routes.
- **useReducer + Context** for the bag, saved to `localStorage`. The state is small (lines + one coupon code), so a state library felt like overkill.
- **Plain CSS** with a few CSS variables. One stylesheet per component or page.
- **Vitest** for the money rules.

No UI kit. Fonts are Bricolage Grotesque and JetBrains Mono. Product photos are from Unsplash.

## Folder map

```
src/
  data/        products, coupons, banks, addresses (all mock)
  lib/
    pricing.ts   totals, delivery fee, coupon rules  (+ tests)
    payment.ts   card brand, Luhn, expiry, UPI checks (+ tests)
    format.ts    ₹ formatting (en-IN) and dates
  state/
    bagReducer.ts  bag actions (add, qty, remove, change size, coupon)
    BagContext.tsx provider, localStorage, derived totals
    order.ts       last placed order
  components/  Header, Footer, ProductCard, VariantSheet, QtyStepper, PriceBreakdown, checkout/*
  pages/       Listing, Bag, Coupons, Checkout, Success
```

All totals come from one function (`calculateTotals` in `lib/pricing.ts`), so the bag, checkout and receipt always show the same numbers.

## Things to try

- Card `4111 1111 1111 1111` (Visa), `5500 0000 0000 0004` (Mastercard), any future MM/YY, any 3-digit CVV.
- UPI ID `fail@upi` makes the payment fail, so you can see the retry.
- Coupon `DIWALI25` is expired. `FLAT200` needs a ₹1,499 bag.
- Add a coupon, then lower quantities until the bag drops under its minimum. The coupon comes off with a note.
- Put a bag above ₹5,000 and cash on delivery is disabled.
