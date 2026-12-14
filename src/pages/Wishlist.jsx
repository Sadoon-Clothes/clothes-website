import { Heart } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import ProductCard from '../components/products/ProductCard'
import { useShop } from '../context/ShopContext'
import { useLocale } from '../context/LocaleContext'
export default function Wishlist() {
  const { wishlist } = useShop()
  const { t } = useLocale()
  if (!wishlist.length) return <main className="container wishlist-page"><EmptyState icon={Heart} title={t('emptyWishlist')} text={t('emptyWishlistText')} /></main>
  return <main className="container wishlist-page"><div className="page-heading"><p className="eyebrow">{t('savedItems')}</p><h1>{t('wishlistTitle')} <span>({wishlist.length})</span></h1></div><div className="product-grid">{wishlist.map((product) => <ProductCard key={product.id} product={product}/>)}</div></main>
}
