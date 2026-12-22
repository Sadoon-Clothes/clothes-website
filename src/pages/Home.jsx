import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, LayoutGrid, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import { getLocalizedContent, initializeStore, storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
import { isProductNew, sortProductsByNewest } from '../utils/productDate'
import { getDisplayPriceAmount } from '../utils/formatPrice'
import { getProductStartingPrice } from '../utils/productColors'

export default function Home() {
  const { locale, t } = useLocale()
  const ForwardArrow = locale === 'ar' ? ArrowLeft : ArrowRight
  const BackwardArrow = locale === 'ar' ? ArrowRight : ArrowLeft
  const [bannerIndex, setBannerIndex] = useState(0)
  const [, setStoreVersion] = useState(0)
  const [featuredCategory, setFeaturedCategory] = useState('all')
  const [featuredSubcategory, setFeaturedSubcategory] = useState('all')
  const productShelfRef = useRef(null)
  const banners = storeData.banners.filter((banner) =>
    banner?.active === true
    && ((typeof banner.title === 'string' && banner.title.trim())
      || (typeof banner.image === 'string' && banner.image.trim())),
  )
  const categories = storeData.categories.filter((category) =>
    typeof category?.name === 'string'
    && category.name.trim()
    && typeof category.slug === 'string'
    && category.slug.trim(),
  )
  useEffect(() => {
    let lastRefreshAt = 0
    const refreshWhenVisible = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastRefreshAt < 1000) return
      lastRefreshAt = Date.now()
      try {
        await initializeStore()
        setBannerIndex(0)
        setStoreVersion((version) => version + 1)
      } catch {
        // Keep showing the already loaded store if the refresh cannot reach the API.
      }
    }
    window.addEventListener('focus', refreshWhenVisible)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => {
      window.removeEventListener('focus', refreshWhenVisible)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [])
  const banner = banners.length ? banners[bannerIndex % banners.length] : null
  const bannerCopy = banner
    ? getLocalizedContent('banners', String(banner.id), locale)
    : {}
  const homepageEditorial = storeData.homepageEditorial || {}
  const editorialCopy = homepageEditorial[locale] || {}
  const fallbackHeroImage = categories.find((category) => category.image)?.image
    || storeData.products.find((product) => product.images?.[0])?.images?.[0]
    || '/images/cto-1-3.jpg'
  const fallbackEditorialImage = storeData.products.find((product) => product.images?.[0])?.images?.[0]
    || '/images/cto-1-3.jpg'
  const newArrivals = sortProductsByNewest(storeData.products.filter((product) => isProductNew(product))).slice(0,4)
  const bestSellers = storeData.products.filter((product) => product.isBestSeller)
  const affordableProducts = sortProductsByNewest(storeData.products.filter((product) => {
    const displayPrice = getDisplayPriceAmount(getProductStartingPrice(product))
    return displayPrice > 0 && displayPrice <= 999
  }))
  const productShelfSource = sortProductsByNewest(storeData.products)
  const selectedCategorySubcategories = storeData.subcategories.filter((subcategory) =>
    (featuredCategory === 'all' || subcategory.categoryId?.toString() === featuredCategory)
    && !(subcategory.parentSubcategoryId || '').toString()
    && subcategory.name && subcategory.slug,
  )
  const selectedSubcategoryIds = featuredSubcategory === 'all' ? [] : (() => {
    const ids = new Set([featuredSubcategory])
    let changed = true
    while (changed) {
      changed = false
      storeData.subcategories.forEach((subcategory) => {
        if (ids.has(subcategory.parentSubcategoryId?.toString()) && !ids.has(subcategory.id?.toString())) {
          ids.add(subcategory.id.toString())
          changed = true
        }
      })
    }
    return ids
  })()
  const shelfProducts = productShelfSource
    .filter((product) => featuredCategory === 'all' || String(product.categoryId) === featuredCategory)
    .filter((product) => featuredSubcategory === 'all' || selectedSubcategoryIds.has(product.subcategoryId?.toString()))
    .slice(0, 12)
  const scrollProductShelf = (distance) => {
    productShelfRef.current?.scrollBy({ left: distance, behavior: 'smooth' })
  }
  return (
    <main>
      {banner ? (
        <section className="hero-banner" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.78), rgba(20,24,21,.12)), url("${banner.image || fallbackHeroImage}")`, backgroundPosition: banner.imagePosition || 'center 38%' }}>
          <div className="container hero-content">
            <p className="eyebrow">{bannerCopy.eyebrow || banner.eyebrow || t('newSeason')}</p>
            <h1 dangerouslySetInnerHTML={{ __html: bannerCopy.title || banner.title }}/>
            <p className="hero-subtitle">{bannerCopy.subtitle || banner.subtitle}</p>
            <div className="hero-actions"><Link className="button button-light" to={banner.buttonLink || '/shop'}>{bannerCopy.buttonText || (locale === 'ar' ? t('shopNow') : banner.buttonText)}</Link><Link className="text-link light" to="/shop">{t('viewAll')} <ForwardArrow size={16}/></Link></div>
          </div>
          {banners.length > 1 && <div className="hero-dots">{banners.map((item, index) => <button key={item.id} className={index === bannerIndex % banners.length ? 'active' : ''} onClick={() => setBannerIndex(index)} aria-label={`${t('showBanner')} ${index + 1}`}/>)}</div>}
        </section>
      ) : (
        <section className="hero-banner home-hero-fallback" style={{ backgroundImage: `linear-gradient(90deg, rgba(18,25,26,.82), rgba(18,25,26,.12)), url("${fallbackHeroImage}")` }}>
          <div className="container hero-content">
            <p className="eyebrow">{locale === 'ar' ? 'سعدون · أناقة بطابع أصيل' : 'Sadoon · Everyday heritage'}</p>
            <h1>{locale === 'ar' ? 'راحة تليق بيومك' : 'Comfort made for your day'}</h1>
            <p className="hero-subtitle">{locale === 'ar' ? 'اكتشف جلاليب وقطعًا مختارة تجمع بين الراحة والتفاصيل الجميلة.' : 'Explore carefully selected pieces made for comfort and effortless style.'}</p>
            <div className="hero-actions">
              <Link className="button button-light" to="/categories">{locale === 'ar' ? 'تسوق الأقسام' : 'Shop categories'} <ForwardArrow size={16}/></Link>
              <Link className="text-link light" to="/shop">{t('viewAllProducts')}</Link>
            </div>
          </div>
        </section>
      )}
      {storeData.products.length > 0 && <section className="featured-shelf container">
        <div className="featured-shelf-heading">
          <div>
            <p className="eyebrow">{locale === 'ar' ? 'اختيارات سعدون' : 'The Sadoon edit'}</p>
            <h2>{locale === 'ar' ? 'ابدأ من هنا' : 'Start exploring'}</h2>
            <p className="featured-shelf-subtitle">{locale === 'ar' ? 'قطع مختارة تقدر تتصفحها بسرعة' : 'A few favorites to get you started'}</p>
          </div>
          <div className="featured-shelf-actions">
            <Link className="text-link" to={featuredCategory === 'all' ? '/shop' : `/shop?category=${featuredCategory}`}>
              {locale === 'ar' ? 'شوف كل المنتجات' : 'See all'} <ForwardArrow size={16}/>
            </Link>
            <div className="shelf-arrows" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
              <button type="button" onClick={() => scrollProductShelf(locale === 'ar' ? 310 : -310)} aria-label={locale === 'ar' ? 'المنتجات السابقة' : 'Previous products'}><BackwardArrow size={18}/></button>
              <button type="button" onClick={() => scrollProductShelf(locale === 'ar' ? -310 : 310)} aria-label={locale === 'ar' ? 'المزيد من المنتجات' : 'More products'}><ForwardArrow size={18}/></button>
            </div>
          </div>
        </div>
        {selectedCategorySubcategories.length > 0 && <div className="featured-category-tabs" role="group" aria-label={locale === 'ar' ? 'الأقسام الفرعية' : 'Subcategories'}>
          <button type="button" className={featuredSubcategory === 'all' ? 'active' : ''} onClick={() => { setFeaturedCategory('all'); setFeaturedSubcategory('all') }}>{locale === 'ar' ? 'الكل' : 'All'}</button>
          {selectedCategorySubcategories.map((subcategory) => {
            const copy = getLocalizedContent('subcategories', subcategory.id, locale)
            return <button type="button" key={subcategory.id} className={featuredSubcategory === String(subcategory.id) ? 'active' : ''} onClick={() => { setFeaturedCategory(String(subcategory.categoryId)); setFeaturedSubcategory(String(subcategory.id)) }}>{copy.name || subcategory.name}</button>
          })}
        </div>}
        {shelfProducts.length > 0
          ? <div className="product-shelf-track" ref={productShelfRef}>{shelfProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div>
          : <p className="featured-shelf-empty">{locale === 'ar' ? 'لا توجد منتجات في هذا القسم حاليًا.' : 'No products in this category yet.'}</p>}
      </section>}
      {affordableProducts.length > 0 && <section className="section container affordable-products">
        <div className="section-head"><div><p className="eyebrow">{locale === 'ar' ? 'اختيارات على قد الميزانية' : 'Easy on your budget'}</p><h2>{locale === 'ar' ? 'منتجات أقل من 1000 جنيه' : 'Under EGP 1,000'}</h2></div></div>
        <div className="product-grid">{affordableProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div>
      </section>}
      <section className="store-benefits container" aria-label={locale === 'ar' ? 'مميزات المتجر' : 'Store highlights'}>
        <div><span><LayoutGrid size={19}/></span><p><strong>{locale === 'ar' ? 'أقسام سهلة' : 'Easy browsing'}</strong><small>{locale === 'ar' ? 'وصل للقطعة المناسبة بسرعة' : 'Find what you are looking for'}</small></p></div>
        <div><span><BadgeCheck size={19}/></span><p><strong>{locale === 'ar' ? 'اختيارات منتقاة' : 'Handpicked styles'}</strong><small>{locale === 'ar' ? 'قطع عملية لكل يوم' : 'Comfortable everyday pieces'}</small></p></div>
        <div><span><Sparkles size={19}/></span><p><strong>{locale === 'ar' ? 'تفاصيل تفرق' : 'Made for the details'}</strong><small>{locale === 'ar' ? 'شوف الصور والمعلومات قبل الاختيار' : 'Explore photos and product details'}</small></p></div>
      </section>
      {categories.length > 0 && <>
        <section className="section container">
          <div className="section-head"><div><p className="eyebrow">{locale === 'ar' ? 'اختار اللي يناسبك' : 'Find your fit'}</p><h2>{t('shopCategory')}</h2></div><Link className="text-link" to="/categories">{t('viewAll')} <ForwardArrow size={16}/></Link></div>
          <div className="category-grid">{categories.map((category) => {
            const count = storeData.products.filter((product) => product.categoryId === category.id).length
            const copy = getLocalizedContent('categories', category.slug, locale)
            const image = category.image || storeData.products.find((product) => product.categoryId === category.id && product.images?.[0])?.images?.[0]
            return <Link className="category-card" key={category.id} to={`/category/${category.slug}`}>
              {image && <img src={image} alt={copy.name || category.name} loading="lazy" style={{ objectPosition: category.image ? category.imagePosition : 'center' }}/>}<div className="category-card-copy"><span className="category-count">{count} {t('products')}</span><h3>{copy.name || category.name}</h3><span className="category-card-link">{locale === 'ar' ? 'تسوق القسم' : 'Shop collection'} <ForwardArrow size={15}/></span></div>
            </Link>
          })}</div>
        </section>
      </>}
      {newArrivals.length > 0 && <section className="section section-soft">
        <div className="container"><div className="section-head"><div><p className="eyebrow">{t('newIn')}</p><h2>{t('newArrivals')}</h2></div><Link className="text-link" to="/shop?sort=newest">{t('newArrivals')} <ForwardArrow size={16}/></Link></div><div className="product-grid">{newArrivals.map((product) => <ProductCard key={product.id} product={product}/>)}</div></div>
      </section>}
      {storeData.products.length > 0 && <section className="editorial container">
        <div className="editorial-image"><img src={homepageEditorial.image || fallbackEditorialImage} alt={locale === 'ar' ? 'جلابية من تشكيلة سعدون' : "A piece from the Sadoon collection"} style={{ objectPosition: homepageEditorial.imagePosition || 'center' }}/></div>
        <div className="editorial-copy"><p className="eyebrow">{editorialCopy.eyebrow || t('editorialEyebrow')}</p><h2>{editorialCopy.title || t('editorialTitle')}</h2><p>{editorialCopy.subtitle || t('editorialText')}</p><Link className="button button-dark" to={homepageEditorial.buttonLink || '/shop'}>{editorialCopy.buttonText || t('discover')}</Link></div>
      </section>}
      {bestSellers.length > 0 && <section className="section container"><div className="section-head"><div><p className="eyebrow">{t('featured')}</p><h2>{t('bestSellers')}</h2></div><Link className="text-link" to="/shop?sort=best-selling">{t('bestSellers')} <ForwardArrow size={16}/></Link></div><div className="product-grid">{bestSellers.slice(0, 4).map((product) => <ProductCard key={product.id} product={product}/>)}</div></section>}
    </main>
  )
}
