import { useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import ProductCard from './ProductCard'
import CollectionProductCard from './CollectionProductCard'
import { getLocalizedContent } from '../../services/storeService'
import { useLocale } from '../../context/LocaleContext'
import { formatPrice } from '../../utils/formatPrice'
import { getProductCreatedAt, sortProductsByNewest } from '../../utils/productDate'
import { getProductColorFilterKey, getProductColorLabel, getProductColorStyle, getProductStartingPrice } from '../../utils/productColors'

export default function CategoryProductBrowser({
  products,
  imageShowcase = true,
  nestedSubcategories = [],
  selectedNestedSubcategoryId = '',
  nestedCategoryBaseUrl = '',
}) {
  const { locale, t } = useLocale()
  const [params, setParams] = useSearchParams()
  const [drawer, setDrawer] = useState(false)
  const [search, setSearch] = useState('')
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [brand, setBrand] = useState('')
  const [rating, setRating] = useState(0)
  const [available, setAvailable] = useState(false)
  const [discounted, setDiscounted] = useState(false)
  const maximumAvailablePrice = Math.max(0, ...products.map(getProductStartingPrice))
  const [priceLimit, setPriceLimit] = useState(maximumAvailablePrice)
  const sort = params.get('sort') || 'featured'
  const queryString = params.toString()
  const withCurrentParams = (url) => queryString ? `${url}?${queryString}` : url
  const sizes = [...new Set(products.flatMap((product) => product.variants?.sizes || []))]
  const colors = [...new Map(products.flatMap((product) => (product.variants?.colors || [])
    .map((value) => [getProductColorFilterKey(value, product), { value, product }]))).values()]
  const brands = [...new Set(products.map((product) => product.brand || 'Sadoon'))]

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const result = products.filter((product) => {
      const localizedName = getLocalizedContent('products', product.slug, locale).name || product.name
      return (!query || `${product.name} ${localizedName} ${product.id}`.toLowerCase().includes(query))
        && (!size || product.variants?.sizes?.includes(size))
        && (!color || product.variants?.colors?.some((value) => getProductColorFilterKey(value, product) === color))
        && (!brand || (product.brand || 'Sadoon') === brand)
        && (!rating || Number(product.rating || 0) >= rating)
        && (!available || Number(product.stock || 0) > 0)
        && (!discounted || Number(product.discount || 0) > 0)
        && getProductStartingPrice(product) <= priceLimit
    })
    if (sort === 'price-low') result.sort((a, b) => getProductStartingPrice(a) - getProductStartingPrice(b))
    if (sort === 'price-high') result.sort((a, b) => getProductStartingPrice(b) - getProductStartingPrice(a))
    if (sort === 'rating') result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    if (sort === 'best-selling') result.sort((a, b) => Number(b.reviewCount || 0) - Number(a.reviewCount || 0))
    if (sort === 'newest') result.sort((a, b) => getProductCreatedAt(b) - getProductCreatedAt(a))
    if (sort === 'featured') return sortProductsByNewest(result)
    return result
  }, [products, search, size, color, brand, rating, available, discounted, priceLimit, sort, locale])

  const changeSort = (value) => {
    const next = new URLSearchParams(params)
    if (value === 'featured') next.delete('sort')
    else next.set('sort', value)
    setParams(next, { replace: true })
  }

  const clear = () => {
    setSearch('')
    setSize('')
    setColor('')
    setBrand('')
    setRating(0)
    setAvailable(false)
    setDiscounted(false)
    setPriceLimit(maximumAvailablePrice)
  }

  const filters = <div className="filter-inner">
    <div className="filter-title"><h3>{t('filters')}</h3><button type="button" onClick={clear}>{t('clear')}</button></div>
    <label className="filter-block"><span>{t('search')}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('searchProduct')}/></label>
    {nestedSubcategories.length > 0 && <div className="filter-block"><span>{locale === 'ar' ? 'الأقسام الفرعية' : 'Collections'}</span>
      <Link className={`check-row category-collection-filter ${!selectedNestedSubcategoryId ? 'active' : ''}`} to={withCurrentParams(nestedCategoryBaseUrl)}>{locale === 'ar' ? 'كل الأقسام' : 'All collections'}</Link>
      {nestedSubcategories.map((item) => {
        const selected = item.id?.toString() === selectedNestedSubcategoryId?.toString()
        const copy = getLocalizedContent('subcategories', item.id, locale)
        return <Link key={item.id} className={`check-row category-collection-filter ${selected ? 'active' : ''}`} to={withCurrentParams(`${nestedCategoryBaseUrl}/${item.slug}`)} aria-current={selected ? 'page' : undefined}>
          {(item.displayImage || item.image) && <img src={item.displayImage || item.image} alt=""/>}<span>{copy.name || item.name}</span>{selected && <b aria-hidden="true">✓</b>}
        </Link>
      })}
    </div>}
    {sizes.length > 0 && <div className="filter-block"><span>{t('size')}</span><div className="size-filter">{sizes.map((item) => <button type="button" key={item} className={size === item ? 'active' : ''} onClick={() => setSize(size === item ? '' : item)}>{item}</button>)}</div></div>}
    {colors.length > 0 && <div className="filter-block"><span>{t('color')}</span><div className="color-filter">{colors.map(({ value, product }) => {
      const label = getProductColorLabel(value, locale, product)
      const filterKey = getProductColorFilterKey(value, product)
      return <button type="button" key={filterKey} className={color === filterKey ? 'active' : ''} title={label} aria-label={label} aria-pressed={color === filterKey} onClick={() => setColor(color === filterKey ? '' : filterKey)} style={{ '--swatch': getProductColorStyle(value, product).backgroundColor || getProductColorStyle(value, product).backgroundImage }}/>
    })}</div></div>}
    {maximumAvailablePrice > 0 && <label className="filter-block"><span>{t('price')} · {formatPrice(priceLimit, locale)}</span><input type="range" min="0" max={maximumAvailablePrice} step={Math.max(1, Math.round(maximumAvailablePrice / 50))} value={priceLimit} onChange={(event) => setPriceLimit(Number(event.target.value))}/></label>}
    {brands.length > 1 && <div className="filter-block"><span>{t('brand')}</span>{brands.map((value) => <label className="check-row" key={value}><input type="radio" name="category-brand" checked={brand === value} onChange={() => setBrand(brand === value ? '' : value)}/>{value}</label>)}</div>}
    <div className="filter-block"><span>{t('rating')}</span>{[4, 3].map((value) => <label className="check-row" key={value}><input type="radio" name="category-rating" checked={rating === value} onChange={() => setRating(rating === value ? 0 : value)}/>{value}+ stars</label>)}</div>
    <label className="check-row"><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)}/>{t('inStock')}</label>
    <label className="check-row"><input type="checkbox" checked={discounted} onChange={(event) => setDiscounted(event.target.checked)}/>{t('onSale')}</label>
  </div>

  return <>
    <div className="category-shop-toolbar">
      <button className="filter-mobile-button" type="button" onClick={() => setDrawer(true)}><SlidersHorizontal size={17}/> {t('filters')}</button>
      <p>{visibleProducts.length} {t('pieces')}</p>
      <label>{t('sort')}<select value={sort} onChange={(event) => changeSort(event.target.value)}><option value="featured">{t('featuredSort')}</option><option value="newest">{t('newestSort')}</option><option value="price-low">{t('lowToHigh')}</option><option value="price-high">{t('highToLow')}</option><option value="rating">{t('highestRated')}</option><option value="best-selling">{t('bestSellingSort')}</option></select></label>
    </div>
    <div className="category-shop-layout">
      <aside className="category-filter-sidebar">{filters}</aside>
      <section className="category-shop-results">
        {visibleProducts.length > 0
          ? <div className={`product-grid category-products ${imageShowcase ? 'collection-product-grid' : ''}`}>
              {visibleProducts.map((product) => imageShowcase
                ? <CollectionProductCard key={product.id} product={product}/>
                : <ProductCard key={product.id} product={product}/>)}</div>
          : products.length > 0 && <div className="empty-state"><h2>{t('noResults')}</h2><p>{t('noResultsText')}</p></div>}
      </section>
    </div>
    {drawer && <><div className="drawer-backdrop" onClick={() => setDrawer(false)}/><aside className="mobile-filter-drawer"><div className="drawer-head"><h2>{t('filters')}</h2><button className="icon-button" type="button" onClick={() => setDrawer(false)} aria-label={t('close')}><X/></button></div>{filters}<button className="button button-dark full-width" type="button" onClick={() => setDrawer(false)}>{t('viewProducts')} {visibleProducts.length}</button></aside></>}
  </>
}
