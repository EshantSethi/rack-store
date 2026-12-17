import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { categories, discountPercent, fetchProducts, type Product } from '../data/products'
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard'
import VariantSheet from '../components/VariantSheet'
import { useBag } from '../state/BagContext'
import './Listing.css'

const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  discount: 'Biggest discount',
} as const
type SortKey = keyof typeof SORTS

export default function Listing() {
  const { dispatch } = useBag()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [params, setParams] = useSearchParams()
  const [sheetFor, setSheetFor] = useState<Product | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // filters live in the url so they survive going to the bag and back
  const category = params.get('cat')
  const under1k = params.get('under') === '1000'
  const sort = (params.get('sort') as SortKey) in SORTS ? (params.get('sort') as SortKey) : 'featured'

  useEffect(() => {
    fetchProducts().then(setProducts)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2500)
    return () => clearTimeout(t)
  }, [toast])

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value === null) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const visible = useMemo(() => {
    if (!products) return []
    let list = products
    if (category) list = list.filter((p) => p.category === category)
    if (under1k) list = list.filter((p) => p.price < 1000)
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'discount') sorted.sort((a, b) => discountPercent(b) - discountPercent(a))
    return sorted
  }, [products, category, under1k, sort])

  function addToBag(product: Product, variant: string) {
    dispatch({ type: 'add', productId: product.id, variant })
    setSheetFor(null)
    setToast(`${product.name} (${variant}) added`)
  }

  const hasFilters = category !== null || under1k

  return (
    <div className="page">
      <section className="hero">
        <h1 className="page-title">
          Pre-loved fits,
          <br />
          <span className="hero-mark">half the price.</span>
        </h1>
        <p className="hero-sub">
          Every piece is checked, washed and tagged by hand. One-offs go fast.
        </p>
      </section>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by category">
          <button
            className={`chip ${category === null ? 'is-on' : ''}`}
            aria-pressed={category === null}
            onClick={() => updateParam('cat', null)}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              className={`chip ${category === c ? 'is-on' : ''}`}
              aria-pressed={category === c}
              onClick={() => updateParam('cat', category === c ? null : c)}
            >
              {c}
            </button>
          ))}
          <button
            className={`chip chip-price ${under1k ? 'is-on' : ''}`}
            aria-pressed={under1k}
            onClick={() => updateParam('under', under1k ? null : '1000')}
          >
            Under ₹1,000
          </button>
        </div>

        <div className="sort">
          <label htmlFor="sort">Sort</label>
          <select
            id="sort"
            className="input"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value === 'featured' ? null : e.target.value)}
          >
            {Object.entries(SORTS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {products === null ? (
        <div className="grid" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <p className="empty-title">Rack's empty here.</p>
          <p>Nothing matches these filters right now. New drops land every week.</p>
          <button className="btn" onClick={() => setParams({}, { replace: true })}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="count mono" aria-live="polite">
            {visible.length} {visible.length === 1 ? 'piece' : 'pieces'}
            {hasFilters && ' · filtered'}
          </p>
          <div className="grid">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} onAdd={setSheetFor} />
            ))}
          </div>
        </>
      )}

      <VariantSheet product={sheetFor} onClose={() => setSheetFor(null)} onConfirm={addToBag} />

      <div className="toast-slot" aria-live="polite">
        {toast && (
          <div className="toast">
            <span>{toast}</span>
            <Link to="/bag">View bag</Link>
          </div>
        )}
      </div>
    </div>
  )
}
