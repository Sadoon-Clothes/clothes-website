import { useMemo, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import EmptyState from '../components/common/EmptyState'
import { getLocalizedContent, storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
import { formatPrice } from '../utils/formatPrice'
import { getProductCreatedAt } from '../utils/productDate'
import { getProductColorLabel, getProductColorStyle, getProductStartingPrice } from '../utils/productColors'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [drawer, setDrawer] = useState(false)
  const [category, setCategory] = useState(params.get('category') || '')
  const [search, setSearch] = useState(params.get('search') || '')
  const [maxPrice, setMaxPrice] = useState(5000)
  const [rating, setRating] = useState(0)
  const [discount, setDiscount] = useState(false)
  const [available, setAvailable] = useState(false)
  const [sort, setSort] = useState(params.get('sort') || 'featured')
  const [sizeFilter, setSizeFilter] = useState('')
  const [colorFilter, setColorFilter] = useState('')
  const [brandFilter, setBrandFilter] = useState('')
  const { locale, t } = useLocale()
  const sizeOptions = [...new Set(storeData.products
    .filter((product) => !category || product.categoryId === Number(category))
    .flatMap((product) => product.variants?.sizes || []))]
  const colorOptions = [...new Map(storeData.products
    .filter((product) => !category || product.categoryId === Number(category))
    .flatMap((product) => (product.variants?.colors || []).map((value) => [value, { value, product }])))
    .values()]
  const products = useMemo(() => {
    let result = storeData.products.filter((product) => {
      const localizedName = getLocalizedContent('products', product.slug, locale).name || product.name
      return (!category || product.categoryId === Number(category)) && (!search || `${product.name} ${localizedName} ${product.id}`.toLowerCase().includes(search.toLowerCase())) && getProductStartingPrice(product) <= maxPrice && (!rating || product.rating >= rating) && (!discount || product.discount > 0) && (!available || product.stock > 0) && (!sizeFilter || product.variants?.sizes?.includes(sizeFilter)) && (!colorFilter || product.variants?.colors?.includes(colorFilter)) && (!brandFilter || (product.brand || 'Sadoon') === brandFilter)
    })
    if (sort === 'price-low') result.sort((a,b) => getProductStartingPrice(a)-getProductStartingPrice(b))
    if (sort === 'price-high') result.sort((a,b) => getProductStartingPrice(b)-getProductStartingPrice(a))
    if (sort === 'rating') result.sort((a,b) => b.rating-a.rating)
    if (sort === 'best-selling') result.sort((a,b) => b.reviewCount-a.reviewCount)
    if (sort === 'newest') result.sort((a,b) => getProductCreatedAt(b)-getProductCreatedAt(a))
    return result
  }, [category, search, maxPrice, rating, discount, available, sort, sizeFilter, colorFilter, brandFilter, locale])
  const clear = () => { setCategory(''); setSearch(''); setMaxPrice(5000); setRating(0); setDiscount(false); setAvailable(false); setSizeFilter(''); setColorFilter(''); setBrandFilter(''); setSort('featured'); setParams({}) }
  const filters = <div className="filter-inner">
    <div className="filter-title"><h3>{t('filters')}</h3><button onClick={clear}>{t('clear')}</button></div>
    <label className="filter-block"><span>{t('search')}</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchProduct')}/></label>
    <div className="filter-block"><span>{t('shopCategory')}</span>{storeData.categories.map((item) => <label className="check-row" key={item.id}><input type="radio" name="category" checked={category === String(item.id)} onChange={() => { setCategory(String(item.id)); setSizeFilter('') }}/>{getLocalizedContent('categories', item.slug, locale).name || item.name}</label>)}</div>
    <div className="filter-block"><span>{t('size')}</span><div className="size-filter">{sizeOptions.map((value) => <button type="button" key={value} className={sizeFilter === value ? 'active' : ''} onClick={() => setSizeFilter(sizeFilter === value ? '' : value)}>{value}</button>)}</div></div>
    {colorOptions.length > 0 && <div className="filter-block"><span>{t('color')}</span><div className="color-filter">{colorOptions.map(({ value, product }) => {
      const label = getProductColorLabel(value, locale, product)
      return <button type="button" key={value} className={colorFilter === value ? 'active' : ''} onClick={() => setColorFilter(colorFilter === value ? '' : value)} title={label} aria-label={label} style={{ '--swatch': getProductColorStyle(value, product).backgroundColor || getProductColorStyle(value, product).backgroundImage }}/>
    })}</div></div>}
    <label className="filter-block"><span>{t('price')} · {formatPrice(maxPrice, locale)}</span><input type="range" min="500" max="5000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}/></label>
    <div className="filter-block"><span>{t('brand')}</span>{storeData.brands.map((brand) => <label className="check-row" key={brand}><input type="radio" name="brand" checked={brandFilter === brand} onChange={() => setBrandFilter(brand)}/>{brand}</label>)}</div>
    <div className="filter-block"><span>{t('rating')}</span>{[4,3].map((value) => <label className="check-row" key={value}><input type="radio" name="rating" checked={rating === value} onChange={() => setRating(value)}/>{value}+ stars</label>)}</div>
    <label className="check-row"><input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)}/>{t('inStock')}</label>
    <label className="check-row"><input type="checkbox" checked={discount} onChange={(e) => setDiscount(e.target.checked)}/>{t('onSale')}</label>
  </div>
  return <main className="container shop-page"><div className="shop-heading"><div><p className="eyebrow">{t('featured')}</p><h1>{t('shopCategory')}</h1></div><p>{products.length} {t('pieces')}</p></div>
    <div className="shop-toolbar"><button className="filter-mobile-button" onClick={() => setDrawer(true)}><SlidersHorizontal size={17}/> {t('filters')}</button><label>{t('sort')}<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">{t('featuredSort')}</option><option value="newest">{t('newestSort')}</option><option value="price-low">{t('lowToHigh')}</option><option value="price-high">{t('highToLow')}</option><option value="rating">{t('highestRated')}</option><option value="best-selling">{t('bestSellingSort')}</option></select></label></div>
    <div className="shop-layout"><aside className="filter-sidebar">{filters}</aside><section>{products.length ? <div className="product-grid shop-grid">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div> : <EmptyState title={t('noResults')} text={t('noResultsText')}/>}</section></div>
    {drawer && <><div className="drawer-backdrop" onClick={() => setDrawer(false)}/><aside className="mobile-filter-drawer"><div className="drawer-head"><h2>{t('filters')}</h2><button className="icon-button" onClick={() => setDrawer(false)} aria-label={t('close')}><X/></button></div>{filters}<button className="button button-dark full-width" onClick={() => setDrawer(false)}>{t('viewProducts')} {products.length}</button></aside></>}
  </main>
}
