import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import { ShopProvider, useShop } from './context/ShopContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { LocaleProvider } from './context/LocaleContext'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import { Categories, CategoryDetails, SubcategoryDetails } from './pages/Categories'
import Deals from './pages/Deals'
import Wishlist from './pages/Wishlist'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import './App.css'

function Toast() {
  const { toast } = useShop()
  return toast ? <div className="toast" role="status">{toast}</div> : null
}

function ProtectedWishlist() {
  const { user } = useAuth()
  const location = useLocation()
  return user
    ? <Wishlist />
    : <Navigate to="/profile" replace state={{ returnTo: `${location.pathname}${location.search}` }} />
}

export default function App() {
  return (
    <LocaleProvider>
    <ThemeProvider>
      <AuthProvider>
        <ShopProvider>
          <BrowserRouter>
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetails />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/category/:slug" element={<CategoryDetails />} />
            <Route path="/category/:slug/:subcategorySlug" element={<SubcategoryDetails />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/wishlist" element={<ProtectedWishlist />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Footer />
          <Toast />
          </BrowserRouter>
        </ShopProvider>
      </AuthProvider>
    </ThemeProvider>
    </LocaleProvider>
  )
}
