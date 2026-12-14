/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState } from 'react'
import { storeData } from '../services/storeService'
import { useLocale } from './LocaleContext'

const ShopContext = createContext(null)
const WISHLIST_KEY = 'sadoon-wishlist'

function loadSavedProducts() {
  const legacyKeys = Object.keys(localStorage).filter((key) => key.startsWith('sadoon-wishlist-'))
  const savedItems = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]')
  if (!Array.isArray(savedItems)) throw new Error('invalid_wishlist_storage')
  for (const key of legacyKeys) {
    const legacyItems = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(legacyItems)) throw new Error('invalid_wishlist_storage')
    savedItems.push(...legacyItems)
  }
  if (savedItems.some((item) => !item || typeof item !== 'object' || item.id == null)) {
    throw new Error('invalid_wishlist_storage')
  }
  const uniqueItems = [...new Map(savedItems.map((item) => [item.id, item])).values()]
  const products = uniqueItems.flatMap((savedItem) => {
    const currentProduct = storeData.products.find((product) => product.id === savedItem.id)
    return currentProduct ? [{ ...savedItem, ...currentProduct }] : []
  })
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(products))
  localStorage.removeItem('sadoon-local-accounts')
  localStorage.removeItem('sadoon-local-session')
  legacyKeys.forEach((key) => localStorage.removeItem(key))
  return products
}

export function ShopProvider({ children }) {
  const { locale } = useLocale()
  const [wishlist, setWishlist] = useState(loadSavedProducts)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(window.sadoonToastTimer)
    window.sadoonToastTimer = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const toggleWishlist = useCallback((product) => {
    const exists = wishlist.some((item) => item.id === product.id)
    const updatedItems = exists
      ? wishlist.filter((item) => item.id !== product.id)
      : [...wishlist, product]
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(updatedItems))
    setWishlist(updatedItems)
    notify(locale === 'ar' ? (exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة') : (exists ? 'Removed from wishlist' : 'Saved to wishlist'))
    return true
  }, [wishlist, locale, notify])

  return <ShopContext.Provider value={{ wishlist, toast, toggleWishlist }}>{children}</ShopContext.Provider>
}

export const useShop = () => useContext(ShopContext)
