import { ArrowLeft, Heart, ImageOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../../context/ShopContext'
import { useLocale } from '../../context/LocaleContext'
import { formatPrice } from '../../utils/formatPrice'
import { getProductNewBadgeExpiry, isProductNew } from '../../utils/productDate'
import { getLocalizedContent, storeData } from '../../services/storeService'
import { getProductColorLabel, getProductColorStyle, getProductStartingPrice } from '../../utils/productColors'

export default function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false)
  const [selectedColor, setSelectedColor] = useState(product.variants?.colors?.[0] || '')
  const { toggleWishlist, wishlist } = useShop()
  const { locale, t } = useLocale()
  const saved = wishlist.some((item) => item.id === product.id)
  const [isNew, setIsNew] = useState(() => isProductNew(product))
  useEffect(() => {
    const expiry = product.newBadgeMode === '24h' ? getProductNewBadgeExpiry(product) : 0
    if (!expiry) {
      setIsNew(isProductNew(product))
      return undefined
    }
    const delay = expiry - Date.now()
    if (delay <= 0) {
      setIsNew(false)
      return undefined
    }
    setIsNew(true)
    const timeout = window.setTimeout(() => setIsNew(false), Math.min(delay, 2147483647))
    return () => window.clearTimeout(timeout)
  }, [product])
  const copy = getLocalizedContent('products', product.slug, locale)
  const category = storeData.categories.find((item) => item.id === product.categoryId)
  const categoryCopy = category ? getLocalizedContent('categories', category.slug, locale) : {}
  const image = (selectedColor && (product.colorImages?.[selectedColor]
    || product.images?.find((item) => product.imageColors?.[item] === selectedColor)))
    || product.images?.find((item) => typeof item === 'string' && item.trim())
  const startingPrice = getProductStartingPrice(product)
  const hasSizePrices = Object.values(product.sizePrices || {}).some((price) => Number(price) !== Number(product.price))
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link className="product-image-link" to={`/product/${product.slug}`} aria-label={copy.name || product.name}>
          {image && !imageFailed
            ? <img className="primary-image" src={image} alt={copy.name || product.name} loading="lazy" onError={() => setImageFailed(true)}/>
            : <span className="product-image-placeholder"><ImageOff size={28}/><small>{locale === 'ar' ? 'الصورة غير متاحة' : 'Image unavailable'}</small></span>}
        </Link>
        {product.discount > 0 && <span className="sale-label">-{product.discount}%</span>}
        {isNew && <span className="new-label">{t('newLabel')}</span>}
        <button className={`wishlist-button ${saved ? 'active' : ''}`} onClick={() => toggleWishlist(product)} aria-label={saved ? t('removeWishlist') : t('saveWishlist')}><Heart size={18} fill={saved ? 'currentColor' : 'none'}/></button>
      </div>
      <div className="product-info">
        {category && <span className="product-category-label">{categoryCopy.name || category.name}</span>}
        <Link to={`/product/${product.slug}`}><h3>{copy.name || product.name}</h3></Link>
        <div className="product-meta"><span className="price">{hasSizePrices && <small className="price-from">{locale === 'ar' ? 'من ' : 'From '}</small>}{formatPrice(startingPrice, locale)}</span>{!hasSizePrices && product.originalPrice > startingPrice && <span className="old-price">{formatPrice(product.originalPrice, locale)}</span>}<span className="rating"><span aria-hidden="true">★</span> {Number(product.rating || 0).toFixed(1)}</span></div>
        {product.variants?.colors && <div className="product-colors">{product.variants.colors.slice(0,4).map((color) => <button type="button" key={color} className={selectedColor === color ? 'active' : ''} title={getProductColorLabel(color, locale, product)} aria-label={getProductColorLabel(color, locale, product)} aria-pressed={selectedColor === color} onClick={() => { setSelectedColor(color); setImageFailed(false) }} style={getProductColorStyle(color, product)}/>)}</div>}
        <Link className="product-view-link" to={`/product/${product.slug}`}>{locale === 'ar' ? 'عرض التفاصيل' : 'View details'} <ArrowLeft size={15}/></Link>
      </div>
    </article>
  )
}
