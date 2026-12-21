import { useEffect, useLayoutEffect, useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import { ShopProvider, useShop } from './context/ShopContext'
import { ThemeProvider } from './context/ThemeContext'
import { LocaleProvider } from './context/LocaleContext'
import { storeData } from './services/storeService'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import { Categories, CategoryDetails, SubcategoryDetails } from './pages/Categories'
import Deals from './pages/Deals'
import Wishlist from './pages/Wishlist'
import NotFound from './pages/NotFound'
import PrivacyPolicy from './pages/PrivacyPolicy'
import './App.css'

function Toast() {
  const { toast } = useShop()
  return toast ? <div className="toast" role="status">{toast}</div> : null
}

function ScrollToTop() {
  const { pathname, search, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView({ block: 'start' })
      return
    }
    window.scrollTo(0, 0)
  }, [pathname, search, hash])

  return null
}

function MetaPixelPageView() {
  const { pathname } = useLocation()
  const lastTrackedPath = useRef(pathname)

  useEffect(() => {
    if (pathname !== lastTrackedPath.current) window.fbq?.('track', 'PageView')
    lastTrackedPath.current = pathname
    let visitorId
    try {
      visitorId = window.localStorage.getItem('sadoon_visitor_id')
      if (!visitorId) {
        visitorId = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
        window.localStorage.setItem('sadoon_visitor_id', visitorId)
      }
    } catch {
      visitorId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }
    const slug = pathname.match(/^\/product\/([^/]+)/)?.[1]
    const productId = slug ? storeData.products.find((product) => product.slug === slug)?.id : null
    fetch(`${(import.meta.env.VITE_API_URL || 'https://clothes-backend-three.vercel.app/api').replace(/\/$/, '')}/analytics/visit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId, ...(productId == null ? {} : { productId }) }),
      keepalive: true,
    }).catch(() => {})
  }, [pathname])

  return null
}

export default function App() {
  return (
    <LocaleProvider>
    <ThemeProvider>
        <ShopProvider>
          <BrowserRouter>
          <ScrollToTop />
          <MetaPixelPageView />
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetails />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/category/:slug" element={<CategoryDetails />} />
            <Route path="/category/:slug/:subcategorySlug" element={<SubcategoryDetails />} />
            <Route path="/category/:slug/:subcategorySlug/:nestedSubcategorySlug" element={<SubcategoryDetails />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/profile" element={<Navigate to="/wishlist" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
          <Toast />
          </BrowserRouter>
        </ShopProvider>
    </ThemeProvider>
    </LocaleProvider>
  )
}
