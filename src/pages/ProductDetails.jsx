import { useState } from 'react'
import { Heart, MessageCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import RatingStars from '../components/common/RatingStars'
import RatingInput from '../components/common/RatingInput'
import ProductCard from '../components/products/ProductCard'
import { getLocalizedContent, reviewService, storeData } from '../services/storeService'
import { useShop } from '../context/ShopContext'
import { useLocale } from '../context/LocaleContext'
import { formatPrice } from '../utils/formatPrice'
import { getProductColorLabel, getProductColorStyle, getProductColorSwatch } from '../utils/productColors'

function getProductImages(product) {
  const colorImages = Object.values(product?.colorImages || {})
  return [...new Set([...(product?.images || []), ...colorImages])]
    .filter((image) => typeof image === 'string' && image.length > 0)
}

function getInitialSelection(product) {
  const color = product?.variants?.colors?.[0] || ''
  const colorImage = product?.colorImages?.[color]
  const imageIndex = getProductImages(product).indexOf(colorImage)
  return {
    productId: product?.id ?? null,
    image: Math.max(0, imageIndex),
    color,
  }
}

export default function ProductDetails() {
  const { slug } = useParams()
  const product = storeData.products.find((item) => item.slug === slug)
  const productImages = getProductImages(product)
  const productId = product?.id ?? null
  const [selection, setSelection] = useState(() => getInitialSelection(product))
  const activeSelection = selection.productId === productId
    ? selection
    : getInitialSelection(product)
  const image = activeSelection.image
  const color = activeSelection.color
  const updateSelection = (changes) => setSelection((current) => ({
    ...(current.productId === productId ? current : getInitialSelection(product)),
    ...changes,
    productId,
  }))
  const setImage = (value) => updateSelection({ image: value })
  const setColor = (value) => updateSelection({ color: value })
  const [sizeSelection, setSizeSelection] = useState(() => ({ productId, size: product?.variants?.sizes?.[0] || '' }))
  const [guide, setGuide] = useState(false)
  const [reviewList, setReviewList] = useState(() => storeData.reviews.filter((review) => review.productId === product?.id))
  const [reviewForm, setReviewForm] = useState({ name: '', email: '', title: '', comment: '', rating: 5 })
  const [reviewMessage, setReviewMessage] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const { locale, t } = useLocale()
  const { toggleWishlist, wishlist } = useShop()
  if (!product) return <main className="container not-found"><h1>{t('productNotFound')}</h1><Link to="/shop" className="button button-dark">{t('returnShop')}</Link></main>
  const saved = wishlist.some((item) => item.id === product.id)
  const submitReview = async (event) => {
    event.preventDefault()
    setReviewMessage('')
    setReviewSubmitting(true)
    try {
      const review = await reviewService.submit({ ...reviewForm, productId: product.id })
      setReviewList((current) => [...current, review])
      setReviewForm({ name: '', email: '', title: '', comment: '', rating: 5 })
      setReviewMessage(locale === 'ar' ? 'تم نشر تقييمك للجميع.' : 'Your review is now public.')
    } catch (error) {
      console.error('Failed to submit review', error)
      setReviewMessage(locale === 'ar' ? 'تعذر إرسال التقييم. حاول مرة أخرى.' : 'Could not submit the review. Please try again.')
    } finally {
      setReviewSubmitting(false)
    }
  }
  const copy = getLocalizedContent('products', product.slug, locale)
  const category = storeData.categories.find((item) => item.id === product.categoryId)
  const subcategory = storeData.subcategories.find((item) => item.id === product.subcategoryId)
  const subcategoryParent = storeData.subcategories.find((item) =>
    item.id?.toString() === subcategory?.parentSubcategoryId?.toString(),
  )
  const subcategoryCopy = getLocalizedContent('subcategories', subcategory?.id, locale)
  const subcategoryParentCopy = getLocalizedContent('subcategories', subcategoryParent?.id, locale)
  const relatedProducts = storeData.products.filter((item) => item.id !== product.id && (
    product.subcategoryId
      ? item.subcategoryId === product.subcategoryId
      : item.categoryId === product.categoryId && !item.subcategoryId
  ))
  const isKids = category?.slug === 'kids'
  const sizeOptions = product.variants?.sizes || []
  const activeSize = sizeSelection.productId === productId && sizeOptions.includes(sizeSelection.size)
    ? sizeSelection.size
    : sizeOptions[0] || ''
  const sizeGuideRows = isKids
    ? [['2-3', '92-98', '52-54'], ['4-5', '104-110', '54-56'], ['6-7', '116-122', '58-60'], ['8-9', '128-134', '62-66'], ['10-12', '140-152', '68-74']]
    : [['XS','82–86','64–68'],['S','87–92','69–74'],['M','93–98','75–80'],['L','99–104','81–86'],['XL','105–112','87–94'],['XXL','113–120','95–102']]
  const categoryCopy = getLocalizedContent('categories', category.slug, locale)
  const displayColor = (value) => getProductColorLabel(value, locale, product)
  const variantPrice = activeSize ? Number(product.sizePrices?.[activeSize]) : NaN
  const currentPrice = Number.isFinite(variantPrice) ? variantPrice : Number(product.price)
  const hasVariantPrice = Number.isFinite(variantPrice) && variantPrice !== Number(product.price)
  const currentOriginalPrice = hasVariantPrice
    ? Number(product.sizeOriginalPrices?.[activeSize] ?? currentPrice)
    : Number(product.originalPrice)
  const currentDiscount = currentOriginalPrice > currentPrice
    ? Math.round((currentOriginalPrice - currentPrice) / currentOriginalPrice * 100)
    : 0
  const specificationLabels = { Material: t('material'), Fit: t('fit'), Length: t('length'), Care: t('care'), Dimensions: t('dimensions'), Closure: t('closure') }
  const productUrl = `${window.location.origin}/product/${product.slug}`
  const productSpecifications = Object.keys(copy.specifications || {}).length
    ? copy.specifications
    : product.specifications || {}
  const orderPrice = currentOriginalPrice > currentPrice
    ? `${formatPrice(currentPrice, locale)} بدل ${formatPrice(currentOriginalPrice, locale)} (خصم ${currentDiscount}%)`
    : formatPrice(currentPrice, locale)
  const orderDetails = [
    activeSize ? `${t('size')}: ${activeSize}` : '',
    color ? `${t('color')}: ${displayColor(color)}` : '',
    ...Object.entries(productSpecifications)
      .filter(([, value]) => value != null && String(value).trim())
      .map(([key, value]) => `${key}: ${value}`),
  ].filter(Boolean)
  const orderMessage = locale === 'ar'
    ? ['عاوز اطلب', `اسم المنتج: ${copy.name || product.name}`, `رقم المنتج: ${product.id}`, `السعر: ${orderPrice}`, ...orderDetails, `رابط المنتج: ${productUrl}`].join('\n')
    : ["I'd like to order", `Product: ${copy.name || product.name}`, `Product number: ${product.id}`, `Price: ${orderPrice}`, ...orderDetails, `Link: ${productUrl}`].join('\n')
  const orderUrl = `https://wa.me/201149136865?text=${encodeURIComponent(orderMessage)}`
  return <main className="container product-page">
    <nav className="breadcrumbs"><Link to="/">{t('home')}</Link><span>/</span><Link to={`/category/${category.slug}`}>{categoryCopy.name || category.name}</Link>{subcategory && <>{subcategoryParent ? <><span>/</span><Link to={`/category/${category.slug}/${subcategoryParent.slug}`}>{subcategoryParentCopy.name || subcategoryParent.name}</Link><span>/</span><Link to={`/category/${category.slug}/${subcategoryParent.slug}/${subcategory.slug}`}>{subcategoryCopy.name || subcategory.name}</Link></> : <><span>/</span><Link to={`/category/${category.slug}/${subcategory.slug}`}>{subcategoryCopy.name || subcategory.name}</Link></>}</>}<span>/</span><span>{copy.name || product.name}</span></nav>
    <div className="product-detail-layout">
      <div className="gallery"><div className="gallery-thumbs">{productImages.map((src, index) => {
        const imageColor = product.imageColors?.[src]
          || Object.entries(product.colorImages || {}).find(([, colorImage]) => colorImage === src)?.[0]
        const thumbColor = imageColor || (image === index ? color : '')
        return <button key={src} className={image === index ? 'active' : ''} style={{ '--gallery-thumb-color': thumbColor ? getProductColorSwatch(thumbColor, product) : '#b69a5b' }} onClick={() => { setImage(index); if (imageColor) setColor(imageColor) }} title={imageColor ? displayColor(imageColor) : undefined}>
          <img src={src} alt={`${copy.name || product.name} ${index + 1}`}/>
          {imageColor && <span className="gallery-thumb-color" style={{ background: getProductColorStyle(imageColor, product).backgroundImage || getProductColorStyle(imageColor, product).backgroundColor }} />}
        </button>
      })}</div><div className="gallery-main"><img src={productImages[image] || productImages[0] || ''} alt={copy.name || product.name}/></div></div>
      <div className="product-detail-copy">
        <p className="eyebrow">{categoryCopy.name || category.name}</p><h1>{copy.name || product.name}</h1>
        <div className="detail-rating"><RatingStars rating={product.rating}/><span>{product.rating} ({product.reviewCount} {t('reviewCount')})</span></div>
        <div className="detail-price"><strong>{formatPrice(currentPrice, locale)}</strong>{currentOriginalPrice > currentPrice && <><span>{formatPrice(currentOriginalPrice, locale)}</span><b>-{currentDiscount}%</b></>}</div>
        <p className="detail-description">{copy.description || product.description}</p>
        {sizeOptions.length > 0 && <div className="variant-block"><div className="variant-head"><strong>{t('size')}</strong><button onClick={() => setGuide(true)}>{t('sizeGuide')}</button></div><div className="variant-options size-price-options">{sizeOptions.map((value) => <button key={value} className={activeSize === value ? 'active' : ''} onClick={() => setSizeSelection({ productId, size: value })}><span>{value}</span><small>{formatPrice(Number(product.sizePrices?.[value] ?? product.price), locale)}</small></button>)}</div></div>}
        {product.variants?.colors && <div className="variant-block"><div className="variant-head"><strong>{t('color')}</strong><span>{displayColor(color || product.variants.colors[0])}</span></div><div className="color-options">{product.variants.colors.map((value) => <button key={value} className={color === value ? 'active' : ''} onClick={() => { setColor(value); const colorImageIndex = productImages.indexOf(product.colorImages?.[value]); const matchingImageIndex = colorImageIndex >= 0 ? colorImageIndex : productImages.findIndex((src) => product.imageColors?.[src] === value); if (matchingImageIndex >= 0) setImage(matchingImageIndex) }} title={displayColor(value)} aria-label={displayColor(value)} style={getProductColorStyle(value, product)}/>)}</div></div>}
        <div className="product-action-row">
          <a className="product-order-link product-order-detail" href={orderUrl} target="_blank" rel="noreferrer"><MessageCircle size={17}/>{locale === 'ar' ? 'اطلب من هنا' : 'Order here'}</a>
          <button className={`save-product-button ${saved ? 'active' : ''}`} onClick={() => toggleWishlist(product)}><Heart size={18} fill={saved ? 'currentColor' : 'none'}/>{saved ? t('removeWishlist') : t('saveWishlist')}</button>
        </div>
      </div>
    </div>
    <div className="product-content-grid"><section><h2>{t('detailsTitle')}</h2><dl>{Object.entries(copy.specifications || product.specifications).map(([key, value]) => <div key={key}><dt>{locale === 'ar' ? specificationLabels[key] || key : key}</dt><dd>{value}</dd></div>)}</dl></section><section><h2>{t('reviews')}</h2><div className="review-summary"><strong>{product.rating}</strong><div><RatingStars rating={product.rating} size={18}/><span>{product.reviewCount} {t('reviewCount')}</span></div></div>{reviewList.length ? reviewList.map((review) => { const reviewCopy = getLocalizedContent('reviews', String(review.id), locale); return <article className="review-card" key={review.id}><div><strong>{reviewCopy.name || review.userName}</strong><span>{review.date}</span></div><RatingStars rating={review.rating}/><h3>{reviewCopy.title || review.title}</h3><p>{reviewCopy.comment || review.comment}</p></article> }) : <p className="muted">{t('firstReview')}</p>}
      <form className="review-form" onSubmit={submitReview}>
        <h3>{locale === 'ar' ? 'أضف تقييمك' : 'Write a review'}</h3>
        <div className="review-form-grid">
          <label>{locale === 'ar' ? 'الاسم الظاهر' : 'Display name'}<input required maxLength={80} value={reviewForm.name} onChange={(event) => setReviewForm({ ...reviewForm, name: event.target.value })}/></label>
          <label>{locale === 'ar' ? 'البريد الإلكتروني (لن يظهر للعامة)' : 'Email (private)'}<input required type="email" value={reviewForm.email} onChange={(event) => setReviewForm({ ...reviewForm, email: event.target.value })}/></label>
        </div>
        <label>{locale === 'ar' ? 'عنوان التقييم' : 'Review title'}<input required maxLength={120} value={reviewForm.title} onChange={(event) => setReviewForm({ ...reviewForm, title: event.target.value })}/></label>
        <div className="review-rating-field"><span>{locale === 'ar' ? 'تقييمك' : 'Your rating'}</span><RatingInput value={reviewForm.rating} onChange={(rating) => setReviewForm({ ...reviewForm, rating })} locale={locale}/></div>
        <label>{locale === 'ar' ? 'التعليق' : 'Comment'}<textarea required minLength={5} maxLength={2000} rows={4} value={reviewForm.comment} onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })}/></label>
        {reviewMessage && <p className="form-message" role="status">{reviewMessage}</p>}
        <button className="button button-dark" disabled={reviewSubmitting}>{reviewSubmitting ? (locale === 'ar' ? 'جارٍ الإرسال…' : 'Submitting…') : (locale === 'ar' ? 'إرسال التقييم' : 'Submit review')}</button>
      </form>
    </section></div>
    {relatedProducts.length > 0 && <section className="section related"><div className="section-head"><div><p className="eyebrow">{t('relatedTitle')}</p><h2>{t('relatedTitle')}</h2></div></div><div className="product-grid">{relatedProducts.slice(0,4).map((item) => <ProductCard key={item.id} product={item}/>)}</div></section>}
    {guide && <div className="modal-backdrop" role="presentation" onMouseDown={() => setGuide(false)}><div className="size-modal" role="dialog" aria-modal="true" aria-label={t('sizeGuide')} onMouseDown={(event) => event.stopPropagation()}><div className="modal-head"><h2>{t('sizeGuide')}</h2><button onClick={() => setGuide(false)} aria-label={t('close')}>×</button></div><table><thead><tr><th>{isKids ? (locale === 'ar' ? 'العمر' : 'Age range') : t('size')}</th><th>{isKids ? (locale === 'ar' ? 'الطول (سم)' : 'Height (cm)') : (locale === 'ar' ? 'الصدر (سم)' : 'Chest (cm)')}</th><th>{isKids ? (locale === 'ar' ? 'الصدر (سم)' : 'Chest (cm)') : (locale === 'ar' ? 'الخصر (سم)' : 'Waist (cm)')}</th></tr></thead><tbody>{sizeGuideRows.map((row)=><tr key={row[0]}>{row.map((cell)=><td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div></div>}
  </main>
}
