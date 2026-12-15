import { ArrowLeft, Heart, ImageOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../../context/ShopContext'
import { useLocale } from '../../context/LocaleContext'
import { formatPrice } from '../../utils/formatPrice'
import { isProductNew } from '../../utils/productDate'
import { getLocalizedContent, storeData } from '../../services/storeService'

export default function ProductCard({ product }) {
  const [imageFailed, setImageFailed] = useState(false)
  const { toggleWishlist, wishlist } = useShop()
  const { locale, t } = useLocale()
  const saved = wishlist.some((item) => item.id === product.id)
  const isNew = isProductNew(product)
  const copy = getLocalizedContent('products', product.slug, locale)
  const category = storeData.categories.find((item) => item.id === product.categoryId)
  const categoryCopy = category ? getLocalizedContent('categories', category.slug, locale) : {}
  const image = product.images?.find((item) => typeof item === 'string' && item.trim())
  const swatch = (color) => ({
    black: '#222222', white: '#ffffff', sand: '#d7c7ad', olive: '#7d8069',
    champagne: '#e1cba5', stone: '#bbb7ad', navy: '#25314a', cream: '#eee7d7',
    charcoal: '#444744', rose: '#c88f91', 'mid wash': '#627c91',
    'light wash': '#a7b9c5', bone: '#e7e0d2', espresso: '#493b32',
    tan: '#b88e64', gold: '#b69a5b', silver: '#b9bec4',
  }[color.toLowerCase()] || '#a5a89e')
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
        <div className="product-meta"><span className="price">{formatPrice(product.price, locale)}</span>{product.originalPrice > product.price && <span className="old-price">{formatPrice(product.originalPrice, locale)}</span>}<span className="rating"><span aria-hidden="true">★</span> {Number(product.rating || 0).toFixed(1)}</span></div>
        {product.variants?.colors && <div className="product-colors">{product.variants.colors.slice(0,4).map((color) => <span key={color} title={color} style={{ backgroundColor: swatch(color) }}/>)}</div>}
        <Link className="product-view-link" to={`/product/${product.slug}`}>{locale === 'ar' ? 'عرض التفاصيل' : 'View details'} <ArrowLeft size={15}/></Link>
      </div>
    </article>
  )
}
