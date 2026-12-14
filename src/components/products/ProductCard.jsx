import { Heart } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useShop } from '../../context/ShopContext'
import { useAuth } from '../../context/AuthContext'
import { useLocale } from '../../context/LocaleContext'
import { formatPrice } from '../../utils/formatPrice'
import { isProductNew } from '../../utils/productDate'
import { getLocalizedContent } from '../../services/storeService'

export default function ProductCard({ product }) {
  const { toggleWishlist, wishlist } = useShop()
  const { user } = useAuth()
  const { locale, t } = useLocale()
  const location = useLocation()
  const navigate = useNavigate()
  const saved = wishlist.some((item) => item.id === product.id)
  const isNew = isProductNew(product)
  const copy = getLocalizedContent('products', product.slug, locale)
  const handleWishlist = () => {
    if (!user) {
      navigate('/profile', { state: { returnTo: `${location.pathname}${location.search}`, wishlistProductId: product.id } })
      return
    }
    toggleWishlist(product)
  }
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
        <Link to={`/product/${product.slug}`}><img className="primary-image" src={product.images[0]} alt={product.name} loading="lazy"/></Link>
        {product.discount > 0 && <span className="sale-label">-{product.discount}%</span>}
        {isNew && <span className="new-label">{t('newLabel')}</span>}
        <button className={`wishlist-button ${saved ? 'active' : ''}`} onClick={handleWishlist} aria-label={saved ? t('removeWishlist') : t('saveWishlist')}><Heart size={18} fill={saved ? 'currentColor' : 'none'}/></button>
      </div>
      <div className="product-info">
        <Link to={`/product/${product.slug}`}><h3>{copy.name || product.name}</h3></Link>
        <div className="product-meta"><span className="price">{formatPrice(product.price, locale)}</span>{product.originalPrice > product.price && <span className="old-price">{formatPrice(product.originalPrice, locale)}</span>}<span className="rating">★ {product.rating}</span></div>
        {product.variants?.colors && <div className="product-colors">{product.variants.colors.slice(0,4).map((color) => <span key={color} title={color} style={{ backgroundColor: swatch(color) }}/>)}</div>}
      </div>
    </article>
  )
}
