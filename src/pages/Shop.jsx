import { useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import EmptyState from '../components/common/EmptyState'
import { getLocalizedContent, storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
import { formatPrice } from '../utils/formatPrice'
import { getProductCreatedAt, sortProductsByNewest } from '../utils/productDate'
import { getProductColorFilterKey, getProductColorLabel, getProductColorStyle, getProductStartingPrice } from '../utils/productColors'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [drawer, setDrawer] = useState(false)
  const [priceLimit, setPriceLimit] = useState(null)
  const [rating, setRating] = useState(0)
  const [discount, setDiscount] = useState(false)
  const [available, setAvailable] = useState(false)
  const [sizeFilter, setSizeFilter] = useState('')
  const [colorFilter, setColorFilter] = useState('')
  const { locale, t } = useLocale()

  const category = params.get('category') || ''
  const selectedSubcategoryId = params.get('subcategory') || ''
  const search = params.get('search') || ''
  const sort = params.get('sort') || 'featured'
  const categories = storeData.categories.filter((item) => item && item.name && item.slug)
  const categorySubcategories = storeData.subcategories.filter(
    (item) => category && item.categoryId?.toString() === category,
  )
  const selectedSubcategory = categorySubcategories.find(
    (item) => item.id?.toString() === selectedSubcategoryId,
  )
  const subcategoryIds = selectedSubcategory
    ? [selectedSubcategory.id?.toString(), ...categorySubcategories
      .filter((item) => item.parentSubcategoryId?.toString() === selectedSubcategoryId)
      .map((item) => item.id?.toString())]
    : []
  const scopedProducts = storeData.products.filter((product) => {
    if (category && product.categoryId?.toString() !== category) return false
    if (selectedSubcategory && !subcategoryIds.includes(product.subcategoryId?.toString())) return false
    return true
  })
  const sizeOptions = [...new Set(scopedProducts.flatMap((product) => product.variants?.sizes || []))]
  const colorOptions = [...new Map(scopedProducts
    .flatMap((product) => (product.variants?.colors || []).map((value) => [getProductColorFilterKey(value, product), { value, product }]))).values()]
  const maximumPrice = Math.max(0, ...scopedProducts.map(getProductStartingPrice))
  const activePriceLimit = Math.min(priceLimit ?? maximumPrice, maximumPrice)
  const isNewArrivals = sort === 'newest'

  const updateParams = (updates, { replace = true } = {}) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace })
  }

  const products = useMemo(() => {
    const result = scopedProducts.filter((product) => {
      const localizedName = getLocalizedContent('products', product.slug, locale).name || product.name
      return (!search || `${product.name} ${localizedName} ${product.id}`.toLowerCase().includes(search.trim().toLowerCase()))
        && getProductStartingPrice(product) <= activePriceLimit
        && (!rating || Number(product.rating || 0) >= rating)
        && (!discount || Number(product.discount || 0) > 0)
        && (!available || Number(product.stock || 0) > 0)
        && (!sizeFilter || product.variants?.sizes?.includes(sizeFilter))
        && (!colorFilter || product.variants?.colors?.some((value) => getProductColorFilterKey(value, product) === colorFilter))
    })
    if (sort === 'price-low') result.sort((a, b) => getProductStartingPrice(a) - getProductStartingPrice(b))
    if (sort === 'price-high') result.sort((a, b) => getProductStartingPrice(b) - getProductStartingPrice(a))
    if (sort === 'rating') result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    if (sort === 'best-selling') result.sort((a, b) => Number(b.reviewCount || 0) - Number(a.reviewCount || 0))
    if (sort === 'newest') result.sort((a, b) => getProductCreatedAt(b) - getProductCreatedAt(a))
    if (sort === 'featured') return sortProductsByNewest(result)
    return result
  }, [scopedProducts, search, activePriceLimit, rating, discount, available, sort, sizeFilter, colorFilter, locale])

  const clear = () => {
    setPriceLimit(null)
    setRating(0)
    setDiscount(false)
    setAvailable(false)
    setSizeFilter('')
    setColorFilter('')
    const next = new URLSearchParams()
    if (sort !== 'featured') next.set('sort', sort)
    setParams(next, { replace: true })
  }

  const filters = <div className="filter-inner">
    <div className="filter-title"><h3>{t('filters')}</h3><button type="button" onClick={clear}>{t('clear')}</button></div>
    <label className="filter-block"><span>{t('search')}</span><input value={search} onChange={(event) => updateParams({ search: event.target.value })} placeholder={t('searchProduct')}/></label>
    <div className="filter-block">
      <span>{t('shopCategory')}</span>
      <label className="check-row"><input type="radio" name="category" checked={!category} onChange={() => { setPriceLimit(null); setSizeFilter(''); setColorFilter(''); updateParams({ category: '', subcategory: '' }) }}/>{locale === 'ar' ? 'كل الأقسام' : 'All categories'}</label>
      {categories.map((item) => <label className="check-row" key={item.id}><input type="radio" name="category" checked={category === item.id?.toString()} onChange={() => { setPriceLimit(null); setSizeFilter(''); setColorFilter(''); updateParams({ category: item.id.toString(), subcategory: '' }) }}/>{getLocalizedContent('categories', item.slug, locale).name || item.name}</label>)}
    </div>
    {category && categorySubcategories.length > 0 && <div className="filter-block">
      <span>{locale === 'ar' ? 'الأقسام الفرعية' : 'Collections'}</span>
      <label className="check-row"><input type="radio" name="subcategory" checked={!selectedSubcategoryId} onChange={() => { setPriceLimit(null); setSizeFilter(''); setColorFilter(''); updateParams({ subcategory: '' }) }}/>{locale === 'ar' ? 'كل الأقسام الفرعية' : 'All collections'}</label>
      {categorySubcategories.map((item) => {
        const parent = item.parentSubcategoryId
          ? categorySubcategories.find((parentItem) => parentItem.id?.toString() === item.parentSubcategoryId.toString())
          : null
        const copy = getLocalizedContent('subcategories', item.id, locale)
        const parentCopy = parent ? getLocalizedContent('subcategories', parent.id, locale) : {}
        return <label className={`check-row shop-subcategory-option ${parent ? 'nested' : ''}`} key={item.id}>
          <input type="radio" name="subcategory" checked={selectedSubcategoryId === item.id?.toString()} onChange={() => { setPriceLimit(null); setSizeFilter(''); setColorFilter(''); updateParams({ subcategory: item.id.toString() }) }}/>
          {parent && <span className="shop-subcategory-parent">{parentCopy.name || parent.name} ·</span>}
          {copy.name || item.name}
        </label>
      })}
    </div>}
    {sizeOptions.length > 0 && <div className="filter-block"><span>{t('size')}</span><div className="size-filter">{sizeOptions.map((value) => <button type="button" key={value} className={sizeFilter === value ? 'active' : ''} onClick={() => setSizeFilter(sizeFilter === value ? '' : value)}>{value}</button>)}</div></div>}
    {colorOptions.length > 0 && <div className="filter-block"><span>{t('color')}</span><div className="color-filter">{colorOptions.map(({ value, product }) => {
      const label = getProductColorLabel(value, locale, product)
      const style = getProductColorStyle(value, product)
      const filterKey = getProductColorFilterKey(value, product)
      return <button type="button" key={filterKey} className={colorFilter === filterKey ? 'active' : ''} onClick={() => setColorFilter(colorFilter === filterKey ? '' : filterKey)} title={label} aria-label={label} aria-pressed={colorFilter === filterKey} style={{ '--swatch': style.backgroundColor || style.backgroundImage }}/>
    })}</div></div>}
    {maximumPrice > 0 && <label className="filter-block"><span>{t('price')} · {formatPrice(activePriceLimit, locale)}</span><input type="range" min="0" max={maximumPrice} step={Math.max(1, Math.round(maximumPrice / 50))} value={activePriceLimit} onChange={(event) => setPriceLimit(Number(event.target.value))}/></label>}
    <div className="filter-block"><span>{t('rating')}</span>{[4, 3].map((value) => <label className="check-row" key={value}><input type="radio" name="rating" checked={rating === value} onChange={() => setRating(rating === value ? 0 : value)}/>{value}+ stars</label>)}</div>
    <label className="check-row"><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)}/>{t('inStock')}</label>
    <label className="check-row"><input type="checkbox" checked={discount} onChange={(event) => setDiscount(event.target.checked)}/>{t('onSale')}</label>
  </div>

  return <main className="container shop-page">
    <div className="shop-heading"><div><p className="eyebrow">{isNewArrivals ? t('newIn') : t('featured')}</p><h1>{isNewArrivals ? t('newIn') : t('shopCategory')}</h1></div><p>{products.length} {t('pieces')}</p></div>
    <div className="shop-toolbar"><button className="filter-mobile-button" type="button" onClick={() => setDrawer(true)}><SlidersHorizontal size={17}/> {t('filters')}</button><label>{t('sort')}<select value={sort} onChange={(event) => updateParams({ sort: event.target.value === 'featured' ? '' : event.target.value })}><option value="featured">{t('featuredSort')}</option><option value="newest">{t('newestSort')}</option><option value="price-low">{t('lowToHigh')}</option><option value="price-high">{t('highToLow')}</option><option value="rating">{t('highestRated')}</option><option value="best-selling">{t('bestSellingSort')}</option></select></label></div>
    <div className="shop-layout"><aside className="filter-sidebar">{filters}</aside><section>{products.length ? <div className="product-grid shop-grid">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <EmptyState title={t('noResults')} text={t('noResultsText')}/>}</section></div>
    {drawer && <><div className="drawer-backdrop" onClick={() => setDrawer(false)}/><aside className="mobile-filter-drawer"><div className="drawer-head"><h2>{t('filters')}</h2><button className="icon-button" type="button" onClick={() => setDrawer(false)} aria-label={t('close')}><X/></button></div>{filters}<button className="button button-dark full-width" type="button" onClick={() => setDrawer(false)}>{t('viewProducts')} {products.length}</button></aside></>}
  </main>
}
