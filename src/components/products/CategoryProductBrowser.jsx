import { useMemo, useState } from 'react'
import ProductCard from './ProductCard'
import CollectionProductCard from './CollectionProductCard'
import { getLocalizedContent } from '../../services/storeService'
import { useLocale } from '../../context/LocaleContext'
import { formatPrice } from '../../utils/formatPrice'
import { getProductColorLabel, getProductColorStyle, getProductStartingPrice } from '../../utils/productColors'

export default function CategoryProductBrowser({ products, imageShowcase = true }) {
  const { locale, t } = useLocale()
  const [search, setSearch] = useState('')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [rating, setRating] = useState(0)
  const [available, setAvailable] = useState(false)
  const [discounted, setDiscounted] = useState(false)
  const maximumAvailablePrice = Math.max(0, ...products.map(getProductStartingPrice))
  const [priceLimit, setPriceLimit] = useState(null)
  const activePriceLimit = Math.min(priceLimit ?? maximumAvailablePrice, maximumAvailablePrice)
  const sizes = [...new Set(products.flatMap((product) => product.variants?.sizes || []))]
  const colors = [...new Map(products.flatMap((product) => (product.variants?.colors || [])
    .map((value) => [value, { value, product }]))).values()]
  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const localizedName = getLocalizedContent('products', product.slug, locale).name || product.name
      return (!query || `${product.name} ${localizedName} ${product.id}`.toLowerCase().includes(query))
        && (!size || product.variants?.sizes?.includes(size))
        && (!color || product.variants?.colors?.includes(color))
        && (!rating || Number(product.rating || 0) >= rating)
        && (!available || Number(product.stock || 0) > 0)
        && (!discounted || Number(product.discount || 0) > 0)
        && getProductStartingPrice(product) <= activePriceLimit
    })
  }, [products, search, size, color, rating, available, discounted, activePriceLimit, locale])

  return <>
    <section className="category-product-filters" aria-label={locale === 'ar' ? 'تصفية منتجات القسم' : 'Filter section products'}>
      <label className="category-filter-search"><span>{t('search')}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('searchProduct')}/></label>
      {sizes.length > 0 && <label><span>{t('size')}</span><select value={size} onChange={(event) => setSize(event.target.value)}><option value="">{locale === 'ar' ? 'كل المقاسات' : 'All sizes'}</option>{sizes.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>}
      {colors.length > 0 && <div className="category-filter-colors"><span>{t('color')}</span><div>{colors.map(({ value, product }) => {
        const label = getProductColorLabel(value, locale, product)
        return <button type="button" key={value} className={color === value ? 'active' : ''} title={label} aria-label={label} aria-pressed={color === value} onClick={() => setColor(color === value ? '' : value)} style={{ '--swatch': getProductColorStyle(value, product).backgroundColor || getProductColorStyle(value, product).backgroundImage }}/>
      })}</div></div>}
      {maximumAvailablePrice > 0 && <label className="category-filter-price"><span>{t('price')} · {formatPrice(activePriceLimit, locale)}</span><input type="range" min="0" max={maximumAvailablePrice} step={Math.max(1, Math.round(maximumAvailablePrice / 50))} value={activePriceLimit} onChange={(event) => setPriceLimit(Number(event.target.value))}/></label>}
      <label><span>{locale === 'ar' ? 'التقييم' : 'Rating'}</span><select value={rating} onChange={(event) => setRating(Number(event.target.value))}><option value={0}>{locale === 'ar' ? 'كل التقييمات' : 'Any rating'}</option><option value={4}>4+</option><option value={3}>3+</option></select></label>
      <label className="category-filter-check"><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)}/>{t('inStock')}</label>
      <label className="category-filter-check"><input type="checkbox" checked={discounted} onChange={(event) => setDiscounted(event.target.checked)}/>{t('onSale')}</label>
    </section>
    <div className="category-product-results"><p>{visibleProducts.length} {t('pieces')}</p></div>
    {visibleProducts.length
      ? <div className={`product-grid category-products ${imageShowcase ? 'collection-product-grid' : ''}`}>
          {visibleProducts.map((product) => imageShowcase
            ? <CollectionProductCard key={product.id} product={product}/>
            : <ProductCard key={product.id} product={product}/>)}</div>
      : <div className="empty-state"><h2>{t('noResults')}</h2><p>{t('noResultsText')}</p></div>}
  </>
}
