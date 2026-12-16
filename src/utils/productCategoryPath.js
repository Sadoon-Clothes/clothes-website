import { getLocalizedContent, storeData } from '../services/storeService'

export function getProductCategoryPath(product, locale) {
  const category = storeData.categories.find(
    (item) => item.id?.toString() === product.categoryId?.toString(),
  )
  const subcategory = storeData.subcategories.find(
    (item) => item.id?.toString() === product.subcategoryId?.toString(),
  )
  const parentSubcategory = subcategory?.parentSubcategoryId
    ? storeData.subcategories.find(
        (item) => item.id?.toString() === subcategory.parentSubcategoryId?.toString(),
      )
    : null

  const categoryName = category
    ? getLocalizedContent('categories', category.slug, locale).name || category.name
    : ''
  const names = [
    categoryName,
    parentSubcategory
      ? getLocalizedContent('subcategories', parentSubcategory.id, locale).name || parentSubcategory.name
      : subcategory
        ? getLocalizedContent('subcategories', subcategory.id, locale).name || subcategory.name
        : '',
    parentSubcategory
      ? getLocalizedContent('subcategories', subcategory.id, locale).name || subcategory.name
      : '',
  ].filter(Boolean)

  const labels = locale === 'ar'
    ? names.flatMap((name) => name.trim().split(/\s+/).filter(Boolean))
    : names
  return [...new Set(labels)].join(' · ')
}
