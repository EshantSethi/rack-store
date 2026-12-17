# Thought process

## The time box

The brief is meant for five days. I had one night. So I went through the brief, listed every must-have, and treated that list as the scope. Nice-to-haves only went in if they were a few lines each (best-offer tag, expandable terms, "you're saving ₹X", skeleton cards, the `fail@upi` path). Everything else is listed at the bottom.

## Design direction

The store is RACK, a secondhand and deadstock streetwear shop. Thrift stores have a very physical look: hand-written price tags, stamps, cardboard. I tried to borrow that instead of the usual soft-shadow card UI:

- Off-white "paper" background, black ink, and one acid-lime accent for things you should press or notice.
- Thick 2px borders and hard offset shadows on hover, like stickers.
- A chunky grotesque for headings and a monospace face for prices and codes, so numbers line up and read like a receipt.
- Small touches: tilted condition stamps on cards, coupons shaped like tickets with a tear line, a hanger on the empty bag, a "PAID" stamp and a torn receipt edge on the success page.

Checkout is quieter on purpose. Same colours, but fewer tilts and stickers, numbered steps, a "secure" note, and a clear summary. It's the screen where people need to trust you.

## Key decisions

**One place for money.** `calculateTotals()` takes bag lines and a coupon and returns every number the UI shows. The bag, checkout and success page all call it (success stores the result at the moment of payment). That's the main way I made sure totals line up everywhere, and it's what the tests cover.

**Coupon rules**
- The minimum order is checked against the bag value *after* product discounts. That's what the customer is actually spending.
- Percentage coupons are capped (`maxDiscount`), and no coupon can take more than the bag value.
- A coupon is valid until the end of its expiry day.
- If the bag shrinks below a coupon's minimum, the coupon is removed and a short message says why. I thought silently keeping a coupon that no longer applies would be confusing.

**Delivery fee.** Free from ₹999, otherwise ₹49. I check it *after* the coupon. Otherwise a ₹1,050 bag with ₹100 off would ship free even though the customer pays ₹950. A test covers this case.

**COD** is based on the final payable amount (under ₹5,000).

**Bag lines** are keyed by product + size. Changing a line's size to one that's already in the bag merges the two lines instead of creating a duplicate. Quantity is capped at 5, since these are mostly one-offs.

**Filters and sort live in the URL**, so going to the bag and pressing back keeps your filters.

**Payments are fake but validated like real ones.** Card numbers are grouped in fours, checked with Luhn, and the brand is detected from the prefix (Visa 4, Mastercard 51–55/2221–2720, RuPay 60/65/81/82/508). Expiry must be a real month that hasn't passed. Card fields use `autocomplete="off"` and nothing is stored. Errors only show after you leave a field, so you don't get yelled at while typing.

**Double taps.** The Pay button is disabled while processing, but a re-render can lag a fast double tap. So there's also a `useRef` flag that returns early if a payment is already in flight.

**Persistence.** The bag and coupon go to `localStorage`. On load, anything with an unknown product id is dropped, so old data can't crash the app. The last order is stored too, so refreshing the success page still works.

**Accessibility basics.** Real `<label>`s, `aria-invalid` + `aria-describedby` on errors, a native `<dialog>` for the size picker (focus trap and Esc for free), `aria-pressed` on filter chips, a visible focus ring everywhere, tap targets of 44px+, and reduced-motion respected.

## Trade-offs

- **Context instead of a store library.** Fine at this size. If the app grew (wishlist, user, orders), I'd move to Zustand or Redux Toolkit.
- **Plain CSS instead of Tailwind or CSS modules.** Quicker for me to get a specific look. The class names are scoped by prefix, but it's not enforced.
- **Mock data is in TypeScript files**, not fetched JSON. There's a fake 700ms delay so the loading state is real.
- **Success needs "Continue shopping" to clear the bag** (as the brief says), so if you go back from the success page your bag is still there. In a real app I'd clear it on successful payment and keep the order separately.
- **Saved addresses are mocked.** New ones only live for the session.

## With more time

- Search, and a wishlist / "move to wishlist" from the bag
- Undo after removing an item
- Saved (masked) cards and remembering the last payment method
- Delivery slot picker
- Downloadable or shareable receipt
- Image swipe / multiple photos per product
- Component tests (React Testing Library) for the checkout flow, plus a Playwright run for the full journey
- A proper focus-management pass when moving between screens
