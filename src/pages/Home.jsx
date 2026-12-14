import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import { getLocalizedContent, storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
import { getProductCreatedAt, isProductNew } from '../utils/productDate'

export default function Home() {
  const { locale, t } = useLocale()
  const [bannerIndex, setBannerIndex] = useState(0)
  const banners = storeData.banners.filter((banner) => banner.active)
  useEffect(() => { const timer = setInterval(() => setBannerIndex((index) => (index + 1) % banners.length), 6000); return () => clearInterval(timer) }, [banners.length])
  const banner = banners[bannerIndex]
  const bannerCopy = getLocalizedContent('banners', String(banner.id), locale)
  const newArrivals = storeData.products.filter((product) => isProductNew(product)).sort((a,b) => getProductCreatedAt(b)-getProductCreatedAt(a)).slice(0,4)
  const bestSellers = storeData.products.filter((product) => product.isBestSeller)
  return (
    <main>
      <section className="hero-banner" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.68), rgba(20,24,21,.08)), url("${banner.image}")` }}>
        <div className="container hero-content">
          <p className="eyebrow">{t('newSeason')} · 2026</p>
          <h1 dangerouslySetInnerHTML={{ __html: bannerCopy.title || banner.title }}/>
          <p className="hero-subtitle">{bannerCopy.subtitle || banner.subtitle}</p>
          <div className="hero-actions"><Link className="button button-light" to={banner.buttonLink}>{bannerCopy.buttonText || (locale === 'ar' ? t('shopNow') : banner.buttonText)}</Link><Link className="text-link light" to="/shop">{t('viewAll')} <ArrowRight size={16}/></Link></div>
        </div>
        <div className="hero-dots">{banners.map((item, index) => <button key={item.id} className={index === bannerIndex ? 'active' : ''} onClick={() => setBannerIndex(index)} aria-label={`${t('showBanner')} ${index + 1}`}/>)}</div>
      </section>
      <section className="quick-categories container" aria-label={t('shopCategory')}>
        {storeData.categories.map((category) => { const copy = getLocalizedContent('categories', category.slug, locale); return <Link key={category.id} to={`/category/${category.slug}`}><img src={category.image} alt={copy.name || category.name} style={{ objectPosition: category.imagePosition }}/><strong>{copy.name || category.name}</strong></Link> })}
      </section>
      <section className="section container">
        <div className="section-head"><div><p className="eyebrow">{t('featured')}</p><h2>{t('shopCategory')}</h2></div><Link className="text-link" to="/categories">{t('viewAll')} <ArrowRight size={16}/></Link></div>
        <div className="category-grid">{storeData.categories.map((category) => {
          const count = storeData.products.filter((product) => product.categoryId === category.id).length
          const copy = getLocalizedContent('categories', category.slug, locale)
          return <Link className="category-card" key={category.id} to={`/category/${category.slug}`}><img src={category.image} alt={copy.name || category.name} loading="lazy" style={{ objectPosition: category.imagePosition }}/><div><h3>{copy.name || category.name}</h3><span>{count} {t('products')}</span></div></Link>
        })}</div>
      </section>
      {newArrivals.length > 0 && <section className="section section-soft">
        <div className="container"><div className="section-head"><div><p className="eyebrow">{t('newIn')}</p><h2>{t('newArrivals')}</h2></div><Link className="text-link" to="/shop?sort=newest">{t('newArrivals')} <ArrowRight size={16}/></Link></div><div className="product-grid">{newArrivals.map((product) => <ProductCard key={product.id} product={product}/>)}</div></div>
      </section>}
      <section className="editorial container">
        <div className="editorial-image"><img src="https://images.unsplash.com/photo-1781106300863-9d309ef97d17?auto=format&fit=crop&w=1200&q=85" alt={locale === 'ar' ? 'جلابية رجالي من تشكيلة سعدون' : "Men's galabeya from the Sadoon collection"}/></div>
        <div className="editorial-copy"><p className="eyebrow">{t('editorialEyebrow')}</p><h2>{t('editorialTitle')}</h2><p>{t('editorialText')}</p><Link className="button button-dark" to="/shop">{t('discover')}</Link></div>
      </section>
      <section className="section container"><div className="section-head"><div><p className="eyebrow">{t('featured')}</p><h2>{t('bestSellers')}</h2></div><Link className="text-link" to="/shop?sort=best-selling">{t('bestSellers')} <ArrowRight size={16}/></Link></div><div className="product-grid">{bestSellers.slice(0, 4).map((product) => <ProductCard key={product.id} product={product}/>)}</div></section>
    </main>
  )
}
