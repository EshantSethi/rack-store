import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { BagProvider } from './state/BagContext'
import Header from './components/Header'
import Footer from './components/Footer'
import Listing from './pages/Listing'
import Bag from './pages/Bag'
import Coupons from './pages/Coupons'
import Checkout from './pages/Checkout'
import Success from './pages/Success'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <BagProvider>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Listing />} />
            <Route path="/bag" element={<Bag />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </BagProvider>
    </BrowserRouter>
  )
}
