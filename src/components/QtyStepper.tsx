import { MAX_QTY } from '../state/bagReducer'
import './QtyStepper.css'

type Props = {
  qty: number
  onChange: (qty: number) => void
  label: string
}

export default function QtyStepper({ qty, onChange, label }: Props) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity for ${label}`}>
      <button onClick={() => onChange(qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity">
        −
      </button>
      <span className="mono" aria-live="polite">
        {qty}
      </span>
      <button onClick={() => onChange(qty + 1)} disabled={qty >= MAX_QTY} aria-label="Increase quantity">
        +
      </button>
    </div>
  )
}
