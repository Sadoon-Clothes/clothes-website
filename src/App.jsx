import { useEffect, useLayoutEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import { ShopProvider, useShop } from './context/ShopContext'
import { ThemeProvider } from './context/ThemeContext'
import { LocaleProvider } from './context/LocaleContext'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import { Categories, CategoryDetails, SubcategoryDetails } from './pages/Categories'
import Deals from './pages/Deals'
import Wishlist from './pages/Wishlist'
import NotFound from './pages/NotFound'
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
  const { pathname, search } = useLocation()

  useEffect(() => {
    if (pathname === '/' && !search) return
    window.fbq?.('track', 'PageView')
  }, [pathname, search])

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
