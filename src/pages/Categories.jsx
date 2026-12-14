import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/products/ProductCard'
import { getLocalizedContent, storeData } from '../services/storeService'
import { useLocale } from '../context/LocaleContext'

export function Categories() {
  const { locale, t } = useLocale()
  return <main className="container category-page"><div className="page-heading"><p className="eyebrow">{t('shopCategory')}</p><h1>{t('categories')}</h1></div><div className="category-page-grid">{storeData.categories.map((category) => { const count = storeData.subcategories.filter((subcategory) => subcategory.categoryId === category.id).length; const copy = getLocalizedContent('categories', category.slug, locale); return <Link key={category.id} to={`/category/${category.slug}`}><img src={category.image} alt={copy.name || category.name} style={{ objectPosition: category.imagePosition }}/><div><h2>{copy.name || category.name}</h2><p>{copy.description || category.description}</p><span>{count} {t('subcategories')}</span></div></Link>})}</div></main>
}

export function CategoryDetails() {
  const { slug } = useParams()
  const { locale, t } = useLocale()
  const category = storeData.categories.find((item) => item.slug === slug)
  if (!category) return <main className="container not-found"><h1>{t('categoryNotFound')}</h1></main>
  const subcategories = storeData.subcategories.filter((subcategory) => subcategory.categoryId === category.id)
  const copy = getLocalizedContent('categories', category.slug, locale)
  return <main className="container category-page"><nav className="breadcrumbs"><Link to="/">{t('home')}</Link><span>/</span><Link to="/categories">{t('categories')}</Link></nav><div className="category-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.7), rgba(20,24,21,.1)), url("${category.image}")` }}><p className="eyebrow">{t('collectionLabel')}</p><h1>{copy.name || category.name}</h1><p>{copy.description || category.description}</p></div><div className="subcategory-grid">{subcategories.map((subcategory) => { const subcategoryCopy = getLocalizedContent('subcategories', subcategory.id, locale); const count = storeData.products.filter((product) => product.subcategoryId === subcategory.id).length; return <Link className="subcategory-card" key={subcategory.id} to={`/category/${category.slug}/${subcategory.slug}`}><img src={subcategory.image} alt={subcategoryCopy.name || subcategory.name} loading="lazy" style={{ objectPosition: subcategory.imagePosition }}/><div><h2>{subcategoryCopy.name || subcategory.name}</h2><p>{subcategoryCopy.description || subcategory.description}</p><span>{count} {t('products')}</span></div></Link>})}</div></main>
}

export function SubcategoryDetails() {
  const { slug, subcategorySlug } = useParams()
  const { locale, t } = useLocale()
  const category = storeData.categories.find((item) => item.slug === slug)
  const subcategory = storeData.subcategories.find((item) => item.slug === subcategorySlug && item.categoryId === category?.id)
  if (!category || !subcategory) return <main className="container not-found"><h1>{t('categoryNotFound')}</h1></main>
  const categoryCopy = getLocalizedContent('categories', category.slug, locale)
  const subcategoryCopy = getLocalizedContent('subcategories', subcategory.id, locale)
  const products = storeData.products.filter((product) => product.subcategoryId === subcategory.id)
  return <main className="container category-page"><nav className="breadcrumbs"><Link to="/">{t('home')}</Link><span>/</span><Link to={`/category/${category.slug}`}>{categoryCopy.name || category.name}</Link><span>/</span><span>{subcategoryCopy.name || subcategory.name}</span></nav><div className="category-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,24,21,.7), rgba(20,24,21,.1)), url("${subcategory.image}")`, backgroundPosition: subcategory.imagePosition }}><p className="eyebrow">{categoryCopy.name || category.name}</p><h1>{subcategoryCopy.name || subcategory.name}</h1><p>{subcategoryCopy.description || subcategory.description}</p></div><div className="product-grid category-products">{products.map((product) => <ProductCard key={product.id} product={product}/>)}</div></main>
}
