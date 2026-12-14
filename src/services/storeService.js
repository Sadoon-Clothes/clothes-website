import { createProductRecord } from '../utils/productDate'

const storeDataUrl = 'https://raw.githubusercontent.com/Sadoon-Clothes/Sadoon-Data-Content/main/storeData.json'

export let storeData

export async function initializeStore() {
  const response = await fetch(storeDataUrl, { cache: 'no-cache' })
  if (!response.ok) throw new Error(`store_data_http_${response.status}`)

  const data = await response.json()
  const collections = ['banners', 'categories', 'subcategories', 'brands', 'products', 'offers', 'reviews']
  if (!data || typeof data !== 'object' || !data.store || typeof data.store !== 'object' || collections.some((key) => !Array.isArray(data[key]))) {
    throw new Error('invalid_store_data')
  }

  storeData = data
}

export const getLocalizedContent = (section, key, locale) => {
  if (locale !== 'ar') return {}
  return storeData.translations?.[locale]?.[section]?.[key] || {}
}
export const productService = {
  getAll: () => Promise.resolve(storeData.products),
  getBySlug: (slug) => Promise.resolve(storeData.products.find((product) => product.slug === slug)),
  getByCategory: (categoryId) => Promise.resolve(storeData.products.filter((product) => product.categoryId === Number(categoryId))),
  create: (product) => Promise.resolve(createProductRecord({ ...product, id: product.id ?? Date.now() })),
}
export const categoryService = {
  getAll: () => Promise.resolve(storeData.categories),
  getBySlug: (slug) => Promise.resolve(storeData.categories.find((category) => category.slug === slug)),
}
export const reviewService = {
  getByProduct: (productId) => Promise.resolve(storeData.reviews.filter((review) => review.productId === Number(productId))),
  submit: (review) => Promise.resolve({ ...review, id: Date.now(), date: new Date().toISOString().slice(0, 10) }),
}
