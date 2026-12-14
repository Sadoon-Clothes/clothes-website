/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState } from 'react'
import { storeData } from '../services/storeService'
import { useAuth } from './AuthContext'
import { useLocale } from './LocaleContext'

const ShopContext = createContext(null)

function wishlistKey(email) {
  return `sadoon-wishlist-${email}`
}

function loadSavedProducts(email) {
  const savedItems = JSON.parse(localStorage.getItem(wishlistKey(email)) || '[]')
  if (!Array.isArray(savedItems)) throw new Error('invalid_wishlist_storage')
  return savedItems.flatMap((savedItem) => {
    const currentProduct = storeData.products.find((product) => product.id === savedItem.id)
    return currentProduct ? [{ ...savedItem, ...currentProduct }] : []
  })
}

export function ShopProvider({ children }) {
  const { user } = useAuth()
  return <UserShopProvider key={user?.email || 'guest'} user={user}>{children}</UserShopProvider>
}

function UserShopProvider({ children, user }) {
  const { locale } = useLocale()
  const [wishlist, setWishlist] = useState(() => user ? loadSavedProducts(user.email) : [])
  const [toast, setToast] = useState(null)

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(window.sadoonToastTimer)
    window.sadoonToastTimer = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const toggleWishlist = useCallback((product) => {
    if (!user) {
      notify(locale === 'ar' ? 'سجّل الدخول أولاً لإضافة المنتجات للمفضلة' : 'Sign in to save products to your wishlist')
      return false
    }

    const savedItems = loadSavedProducts(user.email)
    const exists = savedItems.some((item) => item.id === product.id)
    const updatedItems = exists
      ? savedItems.filter((item) => item.id !== product.id)
      : [...savedItems, product]
    localStorage.setItem(wishlistKey(user.email), JSON.stringify(updatedItems))
    setWishlist(updatedItems)
    notify(locale === 'ar' ? (exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة') : (exists ? 'Removed from wishlist' : 'Saved to wishlist'))
    return true
  }, [user, locale, notify])

  return <ShopContext.Provider value={{ wishlist, toast, toggleWishlist }}>{children}</ShopContext.Provider>
}

export const useShop = () => useContext(ShopContext)
