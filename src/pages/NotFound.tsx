import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="page-title">Nothing on this rack.</h1>
      <Link to="/" className="btn">Back to the shop</Link>
    </div>
  )
}
