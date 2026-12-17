import { discountPercent, type Product } from '../data/products'
import { formatINR } from '../lib/format'
import './ProductCard.css'

type Props = {
  product: Product
  onAdd: (p: Product) => void
}

export default function ProductCard({ product, onAdd }: Props) {
  const off = discountPercent(product)

  return (
    <article className="card">
      <div className="card-img">
        <img src={product.image} alt={product.name} loading="lazy" width={600} height={750} />
        <span className="card-condition">{product.condition}</span>
      </div>
      <div className="card-body">
        <p className="card-brand">{product.brand}</p>
        <h3 className="card-name">{product.name}</h3>
        <div className="card-price">
          <span className="price-now mono">{formatINR(product.price)}</span>
          <s className="price-mrp mono" aria-label={`MRP ${formatINR(product.mrp)}`}>
            {formatINR(product.mrp)}
          </s>
          <span className="price-off">{off}% off</span>
        </div>
        <button className="btn btn-ghost btn-block card-add" onClick={() => onAdd(product)}>
          Add to bag
        </button>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="card card-skeleton" aria-hidden="true">
      <div className="card-img sk" />
      <div className="card-body">
        <div className="sk sk-line" style={{ width: '40%' }} />
        <div className="sk sk-line" style={{ width: '80%' }} />
        <div className="sk sk-line" style={{ width: '55%' }} />
        <div className="sk sk-btn" />
      </div>
    </div>
  )
}
