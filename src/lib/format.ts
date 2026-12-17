const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export function formatINR(amount: number) {
  return `₹${inr.format(Math.round(amount))}`
}

export function formatDate(d: Date) {
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(d: Date) {
  return d.toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  })
}
