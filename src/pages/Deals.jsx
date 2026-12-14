import { Link } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import { storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
export default function Deals() {
  const { t } = useLocale()
  const offers = storeData.offers.filter((offer) => offer.active)
  const products = offers.map((offer) => storeData.products.find((product) => product.id === offer.productId)).filter(Boolean)
  return <main><section className="deals-hero"><div className="container"><p className="eyebrow">{t('limitedTime')}</p><h1>{t('specialOffers')}</h1><p>{t('selectedOffers')}</p></div></section><div className="container deals-grid"><div className="deals-head"><p>{products.length} {t('offers')}</p><Link className="text-link" to="/shop">{t('viewAllProducts')}</Link></div><div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div></div></main>
}
