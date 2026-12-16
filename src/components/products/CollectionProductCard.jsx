import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLocale } from '../../context/LocaleContext'
import { getLocalizedContent } from '../../services/storeService'
import { getProductColorLabel, getProductColorStyle } from '../../utils/productColors'
import { getProductCategoryPath } from '../../utils/productCategoryPath'

export default function CollectionProductCard({ product }) {
  const { locale } = useLocale()
  const [selectedColor, setSelectedColor] = useState(product.variants?.colors?.[0] || '')
  const copy = getLocalizedContent('products', product.slug, locale)
  const categoryPath = getProductCategoryPath(product, locale)
  const image = (selectedColor && (product.colorImages?.[selectedColor]
    || product.images?.find((item) => product.imageColors?.[item] === selectedColor)))
    || product.images?.find((item) => typeof item === 'string' && item.trim())

  return <article className="collection-product-card">
    <Link className="collection-product-image" to={`/product/${product.slug}`} aria-label={copy.name || product.name}>
      {image
        ? <img src={image} alt={copy.name || product.name} loading="lazy"/>
        : <span className="collection-product-placeholder"><ImageOff size={26}/></span>}
    </Link>
    <div className="collection-product-info">
      {categoryPath && <span className="product-category-label">{categoryPath}</span>}
      <Link to={`/product/${product.slug}`}><h3>{copy.name || product.name}</h3></Link>
      {product.variants?.colors?.length > 0 && <div className="product-colors">
        {product.variants.colors.slice(0, 5).map((color) => {
          const label = getProductColorLabel(color, locale, product)
          return <button
            type="button"
            key={color}
            className={selectedColor === color ? 'active' : ''}
            title={label}
            aria-label={label}
            aria-pressed={selectedColor === color}
            onClick={() => setSelectedColor(color)}
            style={getProductColorStyle(color, product)}
          />
        })}
      </div>}
    </div>
  </article>
}
