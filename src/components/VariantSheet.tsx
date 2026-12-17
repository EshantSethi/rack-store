import { useEffect, useRef, useState } from 'react'
import type { Product } from '../data/products'
import { formatINR } from '../lib/format'
import './VariantSheet.css'

type Props = {
  product: Product | null
  onClose: () => void
  onConfirm: (product: Product, variant: string) => void
}

export default function VariantSheet({ product, onClose, onConfirm }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [showError, setShowError] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (product && !dialog.open) {
      setPicked(product.variants.length === 1 ? product.variants[0] : null)
      setShowError(false)
      dialog.showModal()
    } else if (!product && dialog.open) {
      dialog.close()
    }
  }, [product])

  function handleAdd() {
    if (!product) return
    if (!picked) {
      setShowError(true)
      return
    }
    onConfirm(product, picked)
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => {
        // click on the backdrop closes it
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {product && (
        <div className="sheet-inner">
          <div className="sheet-head">
            <img src={product.image} alt="" className="sheet-thumb" />
            <div>
              <p className="sheet-brand">{product.brand}</p>
              <h2 id="sheet-title" className="sheet-title">{product.name}</h2>
              <p className="mono sheet-price">{formatINR(product.price)}</p>
            </div>
            <button className="sheet-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>

          <fieldset className="variant-set">
            <legend>Pick a {product.variantLabel.toLowerCase()}</legend>
            <div className="variant-options">
              {product.variants.map((v) => (
                <label key={v} className={`variant-chip ${picked === v ? 'is-picked' : ''}`}>
                  <input
                    type="radio"
                    name="variant"
                    value={v}
                    checked={picked === v}
                    onChange={() => {
                      setPicked(v)
                      setShowError(false)
                    }}
                  />
                  {v}
                </label>
              ))}
            </div>
            {showError && (
              <p className="field-error" role="alert">
                Choose a {product.variantLabel.toLowerCase()} first.
              </p>
            )}
          </fieldset>

          <button className="btn btn-acid btn-block" onClick={handleAdd}>
            Add to bag
          </button>
        </div>
      )}
    </dialog>
  )
}
