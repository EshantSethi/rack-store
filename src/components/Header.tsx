import { Link } from 'react-router-dom'
import { useBag } from '../state/BagContext'
import './Header.css'

export default function Header() {
  const { totals } = useBag()
  const count = totals.itemCount

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo" aria-label="RACK home">
          <span className="logo-word">RACK</span>
          <span className="logo-sub">secondhand &amp; deadstock</span>
        </Link>
        <Link to="/bag" className="bag-link" aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          <span>Bag</span>
          <span className={`bag-count ${count > 0 ? 'has-items' : ''}`} aria-hidden="true">
            {count}
          </span>
        </Link>
      </div>
    </header>
  )
}
