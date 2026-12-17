import { Link, useParams, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import CategoryProductBrowser from '../components/products/CategoryProductBrowser'
import { getLocalizedContent, storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'
import { sortProductsByNewest } from '../utils/productDate'

function isDisplayableCategory(category) {
  return category
    && typeof category.name === 'string'
    && category.name.trim()
    && typeof category.slug === 'string'
    && category.slug.trim()
}

export function Categories() {
  const { locale, t } = useLocale()
  const categories = storeData.categories.filter(isDisplayableCategory)
  return <main className="container category-page">
    <div className="page-heading"><p className="eyebrow">{t('shopCategory')}</p><h1>{t('categories')}</h1></div>
    {categories.length
      ? <div className="category-page-grid">{categories.map((category) => {
        const rootSubcategories = storeData.subcategories.filter((subcategory) => subcategory.categoryId === category.id && !(subcategory.parentSubcategoryId || '').toString() && isDisplayableCategory(subcategory))
        const subcategoryCount = rootSubcategories.length
        const image = category.image
          || rootSubcategories.find((subcategory) => subcategory.image)?.image
          || storeData.products.find((product) => product.categoryId?.toString() === category.id?.toString() && product.images?.[0])?.images?.[0]
        const directProductCount = storeData.products.filter((product) => product.categoryId === category.id).length
        const directProducts = category.directProducts === true || (!subcategoryCount && directProductCount > 0)
        const count = directProducts
          ? directProductCount
          : subcategoryCount
        const copy = getLocalizedContent('categories', category.slug, locale)
        return <Link key={category.id} to={`/category/${category.slug}`}>
          {image && <img src={image} alt={copy.name || category.name} style={{ objectPosition: category.image ? category.imagePosition : 'center' }}/>}
          <div><h2>{copy.name || category.name}</h2><p>{copy.description || category.description}</p><span>{count} {directProducts ? t('products') : t('subcategories')}</span></div>
        </Link>
      })}</div>
      : <div className="empty-state"><h2>{locale === 'ar' ? 'لا توجد أقسام بعد' : 'No categories yet'}</h2><p>{locale === 'ar' ? 'أضف الأقسام من صفحة المنتجات في تطبيق الإدارة.' : 'Add categories from Products in the manager app.'}</p></div>}
  </main>
}

export function CategoryDetails() {
  const { slug } = useParams()
  const { locale, t } = useLocale()
  const category = storeData.categories.find((item) => item.slug === slug)
  if (!category) return <main className="container not-found"><h1>{t('categoryNotFound')}</h1></main>
  const subcategories = storeData.subcategories.filter((subcategory) => subcategory.categoryId === category.id && !(subcategory.parentSubcategoryId || '').toString() && isDisplayableCategory(subcategory))
  const copy = getLocalizedContent('categories', category.slug, locale)
  const categoryImage = category.image
    || subcategories.find((subcategory) => subcategory.image)?.image
    || storeData.products.find((product) => product.categoryId?.toString() === category.id?.toString() && product.images?.[0])?.images?.[0]
  const directProducts = category.directProducts === true
  const products = sortProductsByNewest(storeData.products.filter((product) => product.categoryId === category.id))
  const unassignedProducts = products.filter((product) => !product.subcategoryId)
  return <main className="container category-page">
    <nav className="breadcrumbs"><Link to="/">{t('home')}</Link><span>/</span><Link to="/categories">{t('categories')}</Link></nav>
    <div className="category-hero" style={categoryImage ? { backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.7), rgba(20,24,21,.1)), url("${categoryImage}")` } : undefined}>
      <p className="eyebrow">{t('collectionLabel')}</p><h1>{copy.name || category.name}</h1><p>{copy.description || category.description}</p>
    </div>
    {directProducts || (!subcategories.length && products.length)
      ? products.length
        ? <div className="product-grid category-products">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div>
        : <div className="empty-state"><h2>{locale === 'ar' ? 'لا توجد منتجات في هذا القسم بعد' : 'No products in this section yet'}</h2></div>
      : subcategories.length
        ? <>
          <div className="subcategory-grid">{subcategories.map((subcategory) => {
            const subcategoryCopy = getLocalizedContent('subcategories', subcategory.id, locale)
            const subcategoryImage = subcategory.image || storeData.products.find((product) => product.subcategoryId?.toString() === subcategory.id?.toString() && product.images?.[0])?.images?.[0]
            const childIds = storeData.subcategories
              .filter((child) => child.parentSubcategoryId?.toString() === subcategory.id?.toString())
              .map((child) => child.id?.toString())
            const count = storeData.products.filter((product) =>
              product.subcategoryId?.toString() === subcategory.id?.toString()
              || childIds.includes(product.subcategoryId?.toString()),
            ).length
            return <Link className="subcategory-card" key={subcategory.id} to={`/category/${category.slug}/${subcategory.slug}`}>
              {subcategoryImage && <img src={subcategoryImage} alt={subcategoryCopy.name || subcategory.name} loading="lazy" style={{ objectPosition: subcategory.image ? subcategory.imagePosition : 'center' }}/>}<div><h2>{subcategoryCopy.name || subcategory.name}</h2><p>{subcategoryCopy.description || subcategory.description}</p><span>{count} {t('products')}</span></div>
            </Link>
          })}</div>
          {!directProducts && unassignedProducts.length > 0 && <div className="product-grid category-products">{unassignedProducts.map((product) => <ProductCard key={product.id} product={product}/>)}</div>}
        </>
        : <div className="empty-state"><h2>{locale === 'ar' ? 'لا توجد أقسام فرعية بعد' : 'No subcategories yet'}</h2><p>{locale === 'ar' ? 'أضف الأقسام الفرعية من صفحة المنتجات في تطبيق الإدارة.' : 'Add subcategories from Products in the manager app.'}</p></div>}
  </main>
}

export function SubcategoryDetails() {
  const { slug, subcategorySlug, nestedSubcategorySlug } = useParams()
  const [searchParams] = useSearchParams()
  const { locale, t } = useLocale()
  const category = storeData.categories.find((item) => item.slug === slug)
  const parentSubcategory = storeData.subcategories.find((item) => item.slug === subcategorySlug && item.categoryId === category?.id && !(item.parentSubcategoryId || '').toString())
  const nestedSubcategories = storeData.subcategories
    .filter((item) => item.parentSubcategoryId?.toString() === parentSubcategory?.id?.toString() && isDisplayableCategory(item))
    .map((item) => ({
      ...item,
      displayImage: item.image || storeData.products.find((product) => product.subcategoryId?.toString() === item.id?.toString())?.images?.[0] || '',
    }))
  const selectedNestedSubcategory = nestedSubcategorySlug
    ? nestedSubcategories.find((item) => item.slug === nestedSubcategorySlug)
    : null
  const subcategory = nestedSubcategorySlug ? selectedNestedSubcategory : parentSubcategory
  if (!category || !parentSubcategory || !subcategory) return <main className="container not-found"><h1>{t('categoryNotFound')}</h1></main>
  const categoryCopy = getLocalizedContent('categories', category.slug, locale)
  const subcategoryCopy = getLocalizedContent('subcategories', subcategory.id, locale)
  const products = storeData.products.filter((product) => product.subcategoryId?.toString() === subcategory.id?.toString())
  const imageShowcase = subcategory.imageShowcase === true
  const parentUrl = `/category/${category.slug}/${parentSubcategory.slug}`
  const routeQuery = searchParams.toString()
  const withRouteQuery = (url) => routeQuery ? `${url}?${routeQuery}` : url
  return <main className="container category-page">
    <nav className="breadcrumbs"><Link to="/">{t('home')}</Link><span>/</span><Link to={withRouteQuery(`/category/${category.slug}`)}>{categoryCopy.name || category.name}</Link><span>/</span><Link to={withRouteQuery(parentUrl)}>{getLocalizedContent('subcategories', parentSubcategory.id, locale).name || parentSubcategory.name}</Link>{selectedNestedSubcategory && <><span>/</span><span>{subcategoryCopy.name || subcategory.name}</span></>}</nav>
    <nav className="collection-path" aria-label={locale === 'ar' ? 'مسار الأقسام' : 'Collection path'}>
      <Link to={withRouteQuery(`/category/${category.slug}`)}>{categoryCopy.name || category.name}</Link><span aria-hidden="true">›</span>
      <Link to={withRouteQuery(parentUrl)} className={!selectedNestedSubcategory ? 'active' : ''} aria-current={!selectedNestedSubcategory ? 'page' : undefined}>{getLocalizedContent('subcategories', parentSubcategory.id, locale).name || parentSubcategory.name}</Link>
      {selectedNestedSubcategory && <><span aria-hidden="true">›</span><span className="active" aria-current="page">{subcategoryCopy.name || subcategory.name}</span></>}
    </nav>
    <div className="category-hero" style={subcategory.image ? { backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.7), rgba(20,24,21,.1)), url("${subcategory.image}")`, backgroundPosition: subcategory.imagePosition } : undefined}><p className="eyebrow">{categoryCopy.name || category.name}</p><h1>{subcategoryCopy.name || subcategory.name}</h1><p>{subcategoryCopy.description || subcategory.description}</p></div>
    {nestedSubcategories.length > 0 && <nav className="nested-subcategory-grid" aria-label={locale === 'ar' ? 'الأقسام داخل هذا القسم' : 'Collections in this section'}>
      {nestedSubcategories.map((nested) => {
        const nestedCopy = getLocalizedContent('subcategories', nested.id, locale)
        const count = storeData.products.filter((product) => product.subcategoryId?.toString() === nested.id?.toString()).length
        const selected = nested.id?.toString() === selectedNestedSubcategory?.id?.toString()
        return <Link className={`nested-subcategory-card ${selected ? 'selected' : ''}`} key={nested.id} to={withRouteQuery(`${parentUrl}/${nested.slug}`)} aria-current={selected ? 'page' : undefined}>
          {nested.displayImage ? <img src={nested.displayImage} alt={nestedCopy.name || nested.name} loading="lazy" style={{ objectPosition: nested.imagePosition || 'center' }}/> : <span className="nested-subcategory-placeholder"/>}
          <span className="nested-subcategory-copy"><strong>{nestedCopy.name || nested.name}</strong><small>{count} {t('products')}</small></span>
          {selected && <span className="nested-subcategory-selected">{locale === 'ar' ? 'المختار' : 'Selected'}</span>}
        </Link>
      })}
    </nav>}
    {(products.length > 0 || nestedSubcategories.length > 0) && <CategoryProductBrowser
      key={subcategory.id}
      products={products}
      imageShowcase={imageShowcase}
      nestedSubcategories={nestedSubcategories}
      selectedNestedSubcategoryId={selectedNestedSubcategory?.id?.toString() || ''}
      nestedCategoryBaseUrl={parentUrl}
    />}
    {!products.length && !nestedSubcategories.length && <div className="empty-state"><h2>{locale === 'ar' ? 'لا توجد منتجات في هذا القسم بعد' : 'No products in this section yet'}</h2></div>}
  </main>
}
