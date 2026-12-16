import { Link } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import { storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
export default function Deals() {
  const { locale, t } = useLocale()
  const offers = storeData.offers.filter((offer) => offer.active)
  const products = offers.map((offer) => storeData.products.find((product) => product.id === offer.productId)).filter(Boolean)
  const hero = storeData.dealsHero || {}
  const copy = hero[locale] || hero.ar || {}
  const image = hero.image || products.find((product) => product.images?.[0])?.images?.[0] || '/images/cto-1-3.jpg'
  return <main><section className="deals-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.86), rgba(20,24,21,.2)), url("${image}")`, backgroundPosition: hero.imagePosition || 'center' }}><div className="container"><p className="eyebrow">{copy.eyebrow || t('limitedTime')}</p><h1>{copy.title || t('specialOffers')}</h1><p>{copy.subtitle || t('selectedOffers')}</p></div></section><div className="container deals-grid"><div className="deals-head"><p>{products.length} {t('offers')}</p><Link className="text-link" to="/shop">{t('viewAllProducts')}</Link></div><div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div></div></main>
}
